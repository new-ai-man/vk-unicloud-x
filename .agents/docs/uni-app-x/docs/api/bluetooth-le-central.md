> uni-app x 项目的蓝牙能力支持以下平台：
*  app-android、app-ios 平台：HBuilderX 5.36 及以上版本已内置支持；低于 HBuilderX 5.36 的版本，请安装 [uni-bluetooth](https://ext.dcloud.net.cn/plugin?id=30539)插件;
* app-harmony 平台：请安装 [uni-bluetooth](https://ext.dcloud.net.cn/plugin?id=30539)插件 1.1.0 及以上版本使用。
* [uni-bluetooth](https://ext.dcloud.net.cn/plugin?id=30539)插件提供与内置蓝牙能力一致的 API。项目如需兼容不同 HBuilderX 版本，或需要支持 HarmonyOS，建议安装并使用 uni-bluetooth 1.1.0 及以上版本。

## 模块介绍

蓝牙低功耗（BLE）中心设备相关接口，用于与蓝牙设备建立连接、发现其服务与特征值，并对特征值进行读写、订阅通知等操作。

### 什么是 BLE 中心设备

BLE 中的 **中心设备（Central）** 和 **外围设备（Peripheral，也称外设）** 是设备在建立蓝牙连接时承担的两种角色。在本文的使用场景中，运行应用的手机作为中心设备，蓝牙体温计、心率带、传感器等作为外围设备。

| 角色 | 主要职责 | 示例 |
| --- | --- | --- |
| **中心设备（Central）** | 扫描外围设备的广播，选择目标设备并主动发起连接。 | 手机运行应用，搜索附近的蓝牙体温计并连接。 |
| **外围设备（Peripheral）** | 发送广播，让中心设备发现自己；处于可连接状态时，接受中心设备发起的连接。 | 蓝牙体温计发送广播，等待手机连接。 |

**中心** 和 **外围** 描述的是连接角色，不表示设备性能高低，也不限定数据只能单向传输。连接后，手机既可以向外设发送指令，也可以读取外设的数据，或接收外设上报的数据。角色也不是由硬件类型固定决定的，手机可承担的角色取决于系统能力和所使用的接口；本文介绍的是应用作为中心设备的用法。

例如，手机读取蓝牙体温计的数据时：

1. 体温计发送广播，手机通过扫描发现它。
2. 手机主动发起连接，体温计接受连接。
3. 手机发现体温计提供的服务和特征值，找到用于传输温度的数据点。
4. 手机按特征值支持的操作读取温度，或开启通知，在体温计上报新温度时接收数据。如果设备协议提供可写的配置特征值，手机还可以写入配置。

扫描到设备只表示收到了广播，不代表已经连接，也不保证设备当前接受连接；连接成功后，还需发现服务与特征值，才能按设备协议通信。

### 服务与特征值

连接后的数据通信通常使用 **GATT（通用属性配置文件）**，将设备功能组织为服务和特征值：

- **服务**：设备对外提供的一组功能，由 UUID 标识，可包含一个或多个特征值；
- **特征值**：服务下的数据点，由 UUID 标识，其 `properties` 描述支持的操作，如 read、write、notify、indicate 等；
- **UUID**：用于标识服务和特征值。调用接口时，使用 uni.getBLEDeviceServices 和 uni.getBLEDeviceCharacteristics 返回的 UUID。

在上述体温计示例中，可以将“测温功能”理解为服务，将“温度数据”理解为其中的特征值。实际使用哪个 UUID、数据如何编码、是否需要先发送指令，应以设备协议为准。

GATT 还区分 **客户端（Client）** 和 **服务端（Server）**：客户端发起读取、写入等请求，服务端提供服务和特征值、响应请求，并可发送通知或指示。在本文的典型场景中，手机既是 BLE 中心设备，也是 GATT 客户端；外设既是 BLE 外围设备，也是 GATT 服务端。这两组角色分别描述连接分工和数据访问分工，概念上应分别理解。

本文负责连接与数据通信，[蓝牙-通用](./bluetooth-general.md)负责适配器管理与设备发现。各接口及参数的支持范围以对应的兼容性表为准。

## 使用流程

::: warning 注意事项

使用前，需先按[蓝牙-通用](./bluetooth-general.md)中的流程初始化适配器并发现目标设备。建立连接后，先发现服务和特征值，再进行读写或开启通知；断开连接后需重新连接并重新发现服务与特征值。

:::

<img class="zooming" src="../static/bluetooth-le-central-flow.svg" alt="BLE 中心设备流程：连接设备、发现服务和特征值、按属性收发数据并清理连接" width="400">

1. 注册 [uni.onBLEConnectionStateChange](#onbleconnectionstatechange) 和 [uni.onBLECharacteristicValueChange](#onblecharacteristicvaluechange)，分别接收连接状态变化和特征值数据。
2. 使用扫描返回的 `deviceId`，调用 [uni.createBLEConnection](#createbleconnection) 连接目标设备。
3. 连接成功后，调用 [uni.getBLEDeviceServices](#getbledeviceservices) 发现服务，再调用 [uni.getBLEDeviceCharacteristics](#getbledevicecharacteristics) 获取目标服务的特征值及其属性。
4. 按特征值属性调用 [uni.readBLECharacteristicValue](#readblecharacteristicvalue) 或 [uni.writeBLECharacteristicValue](#writeblecharacteristicvalue)。调用 `readBLECharacteristicValue` 前需先注册 `onBLECharacteristicValueChange`，读取结果通过该事件的 `value` 返回；读取不要求先开启通知。
5. 如需接收外设主动发送的数据，调用 [uni.notifyBLECharacteristicValueChange](#notifyblecharacteristicvaluechange) 开启通知，通过已注册的特征值变化事件监听接收数据。
6. 按需调用 [uni.getBLEDeviceRSSI](#getbledevicerssi) 获取信号强度；iOS 写入长度与 MTU 的说明见 [uni.getBLEMTU](#getblemtu) 和 [uni.setBLEMTU](#setblemtu)。
7. 不再需要通知时将其关闭；通信结束后调用 [uni.closeBLEConnection](#closebleconnection)，并移除当前页面或组件注册的事件监听。

## 权限@permission

蓝牙权限与[蓝牙-通用](./bluetooth-general.md#permission)一致，请先按该页完成各端权限配置。

## 注意事项@tips

### 通用

- **以特征值属性为准**：读、写和通知分别要求特征值支持对应的操作；支持读取不代表支持通知或写入。
- **重新连接后重新发现**：断线重连后，应重新获取服务与特征值，并按需开启通知，不要直接沿用上次连接的结果。
- **区分通知与事件监听**：关闭外设通知需调用 `notifyBLECharacteristicValueChange` 并传入 `state: false`；`offBLECharacteristicValueChange` 只移除事件监听，不能代替关闭通知。
- **按监听所属范围清理**：不再使用时移除自身注册的特征值和连接状态监听。当前 iOS 插件可保存 `on*` 返回的监听 ID，并将该 ID 传给对应的 `off*`，避免清空其他页面的监听。
- **控制写入长度与时序**：单次写入长度由平台和当前连接决定，超长数据需由业务分包；同一连接上的读写与通知配置操作宜按完成回调依次执行。


<!-- UTSAPIJSON.createBLEConnection.name -->

<!-- UTSAPIJSON.createBLEConnection.description -->

<!-- UTSAPIJSON.createBLEConnection.compatibility -->

<!-- UTSAPIJSON.createBLEConnection.param -->

<!-- UTSAPIJSON.createBLEConnection.fileFormats -->

<!-- UTSAPIJSON.createBLEConnection.returnValue -->

<!-- UTSAPIJSON.createBLEConnection.example -->

<!-- UTSAPIJSON.createBLEConnection.tutorial -->

### iOS 使用说明

- 先初始化适配器并扫描到目标设备，再传入扫描返回的 `deviceId`。能扫描到设备只表示收到了广播，不保证外设当前接受连接。
- 先注册 `onBLEConnectionStateChange`，再发起连接。同一设备不要并行调用多次 `createBLEConnection`，避免重复连接导致失败。
- 在 `success` 回调后调用 `getBLEDeviceServices` 和 `getBLEDeviceCharacteristics`，再开始读写或开启通知。连接成功不代表服务发现、特征值发现或业务认证已完成。
- `timeout` 的单位是毫秒，应设置为大于 0 的数值，并结合真机耗时确定。当前 iOS 插件不传时不设置连接超时期限，但仍可能因系统报告失败或适配器状态变化而结束。
- 当前 iOS 插件对已经连接的设备再次调用连接会返回成功。

### iOS 连接失败与超时排查 @ios-connection-troubleshooting

`createBLEConnection` 失败时，先确认适配器已初始化且可用，并使用扫描返回的 `deviceId`。连接成功后的服务发现、读写和通知问题，应按对应接口排查。

连接超时表示未在指定时间内完成连接，不代表设备已关机或停止广播；等待上一次断开完成也可能超时。能扫描到设备，不代表设备当前接受连接。

可按以下方向排查：

| 可能原因 | 检查与处理方式 |
| --- | --- |
| 信号弱或干扰 | 靠近外设，在干扰较少的环境中重试。 |
| 外设被占用或不可连接 | 断开其他手机、App 或调试工具的连接，确认外设处于可连接模式。 |
| 重复连接或断开未完成 | 同一设备只保留一个连接流程，避免并行连接或立即反复重连。 |
| 超时时间过短 | 结合正常连接耗时，适当增加 `timeout` 后对比。 |
| 外设重启或配对信息变化 | 重新扫描；若提示配对异常，按设备说明重新配对。持续失败时检查外设日志。 |
| 连接过多或系统暂不可用 | 关闭不必要的连接和扫描，通过 `onBluetoothAdapterStateChange` 确认可用后再试。 |

重试应设置间隔和次数上限，持续失败时提示用户检查设备。重连成功后，需重新发现服务和特征值，并按需开启通知。


<!-- UTSAPIJSON.closeBLEConnection.name -->

<!-- UTSAPIJSON.closeBLEConnection.description -->

<!-- UTSAPIJSON.closeBLEConnection.compatibility -->

<!-- UTSAPIJSON.closeBLEConnection.param -->

<!-- UTSAPIJSON.closeBLEConnection.fileFormats -->

<!-- UTSAPIJSON.closeBLEConnection.returnValue -->

<!-- UTSAPIJSON.closeBLEConnection.example -->

<!-- UTSAPIJSON.closeBLEConnection.tutorial -->


<!-- UTSAPIJSON.onBLEConnectionStateChange.name -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.description -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.compatibility -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.param -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.fileFormats -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.returnValue -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.example -->

<!-- UTSAPIJSON.onBLEConnectionStateChange.tutorial -->


<!-- UTSAPIJSON.offBLEConnectionStateChange.name -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.description -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.compatibility -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.param -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.fileFormats -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.returnValue -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.example -->

<!-- UTSAPIJSON.offBLEConnectionStateChange.tutorial -->


<!-- UTSAPIJSON.getBLEDeviceRSSI.name -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.description -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.compatibility -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.param -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.fileFormats -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.returnValue -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.example -->

<!-- UTSAPIJSON.getBLEDeviceRSSI.tutorial -->


<!-- UTSAPIJSON.getBLEMTU.name -->

<!-- UTSAPIJSON.getBLEMTU.description -->

<!-- UTSAPIJSON.getBLEMTU.compatibility -->

<!-- UTSAPIJSON.getBLEMTU.param -->

<!-- UTSAPIJSON.getBLEMTU.fileFormats -->

<!-- UTSAPIJSON.getBLEMTU.returnValue -->

<!-- UTSAPIJSON.getBLEMTU.example -->

<!-- UTSAPIJSON.getBLEMTU.tutorial -->

### iOS 注意事项

- 当前 iOS 插件返回的 `mtu` 是指定 `writeType` 对应的最大可写数据长度，单位为字节，不是 ATT MTU；不传 `writeType` 时按 `write` 查询。
- 直接以返回值作为该写模式的单次写入长度上限，无需再减 3，也不能通过加 3 推算 ATT MTU。查询时的 `writeType` 应与实际写入时一致。
- 返回的长度上限不代表外设业务协议支持任意长度的数据，分包还需遵循设备协议。


<!-- UTSAPIJSON.setBLEMTU.name -->

<!-- UTSAPIJSON.setBLEMTU.description -->

<!-- UTSAPIJSON.setBLEMTU.compatibility -->

<!-- UTSAPIJSON.setBLEMTU.param -->

<!-- UTSAPIJSON.setBLEMTU.fileFormats -->

<!-- UTSAPIJSON.setBLEMTU.returnValue -->

<!-- UTSAPIJSON.setBLEMTU.example -->

<!-- UTSAPIJSON.setBLEMTU.tutorial -->

### iOS 注意事项

iOS 不支持主动设置 MTU，当前插件调用此接口会执行 `fail` 和 `complete`，返回不支持错误。写入前可通过 `getBLEMTU` 查询对应写模式的最大可写长度。


<!-- UTSAPIJSON.onBLEMTUChange.name -->

<!-- UTSAPIJSON.onBLEMTUChange.description -->

<!-- UTSAPIJSON.onBLEMTUChange.compatibility -->

<!-- UTSAPIJSON.onBLEMTUChange.param -->

<!-- UTSAPIJSON.onBLEMTUChange.fileFormats -->

<!-- UTSAPIJSON.onBLEMTUChange.returnValue -->

<!-- UTSAPIJSON.onBLEMTUChange.example -->

<!-- UTSAPIJSON.onBLEMTUChange.tutorial -->


<!-- UTSAPIJSON.offBLEMTUChange.name -->

<!-- UTSAPIJSON.offBLEMTUChange.description -->

<!-- UTSAPIJSON.offBLEMTUChange.compatibility -->

<!-- UTSAPIJSON.offBLEMTUChange.param -->

<!-- UTSAPIJSON.offBLEMTUChange.fileFormats -->

<!-- UTSAPIJSON.offBLEMTUChange.returnValue -->

<!-- UTSAPIJSON.offBLEMTUChange.example -->

<!-- UTSAPIJSON.offBLEMTUChange.tutorial -->


<!-- UTSAPIJSON.getBLEDeviceServices.name -->

<!-- UTSAPIJSON.getBLEDeviceServices.description -->

<!-- UTSAPIJSON.getBLEDeviceServices.compatibility -->

<!-- UTSAPIJSON.getBLEDeviceServices.param -->

<!-- UTSAPIJSON.getBLEDeviceServices.fileFormats -->

<!-- UTSAPIJSON.getBLEDeviceServices.returnValue -->

<!-- UTSAPIJSON.getBLEDeviceServices.example -->

<!-- UTSAPIJSON.getBLEDeviceServices.tutorial -->


<!-- UTSAPIJSON.getBLEDeviceCharacteristics.name -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.description -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.compatibility -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.param -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.fileFormats -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.returnValue -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.example -->

<!-- UTSAPIJSON.getBLEDeviceCharacteristics.tutorial -->


<!-- UTSAPIJSON.readBLECharacteristicValue.name -->

<!-- UTSAPIJSON.readBLECharacteristicValue.description -->

<!-- UTSAPIJSON.readBLECharacteristicValue.compatibility -->

<!-- UTSAPIJSON.readBLECharacteristicValue.param -->

<!-- UTSAPIJSON.readBLECharacteristicValue.fileFormats -->

<!-- UTSAPIJSON.readBLECharacteristicValue.returnValue -->

<!-- UTSAPIJSON.readBLECharacteristicValue.example -->

<!-- UTSAPIJSON.readBLECharacteristicValue.tutorial -->

### 注意事项

- 先注册 `onBLECharacteristicValueChange`，再发起读取。读取结果通过该事件的 `value` 返回，`readBLECharacteristicValue` 的成功回调不包含特征值数据。
- 主动读取要求特征值支持 `read`，无需先调用 `notifyBLECharacteristicValueChange` 开启通知。
- 多设备或多特征值共用事件监听时，应按事件中的 `deviceId`、`serviceId` 和 `characteristicId` 匹配数据来源。


<!-- UTSAPIJSON.writeBLECharacteristicValue.name -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.description -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.compatibility -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.param -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.fileFormats -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.returnValue -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.example -->

<!-- UTSAPIJSON.writeBLECharacteristicValue.tutorial -->

### 注意事项

- 应根据特征值属性选择 `writeType`：`write` 为有响应写，`writeNoResponse` 为无响应写。当前 iOS 插件不传时使用 `write`，不会因特征值只支持无响应写而自动切换；此时需显式传入 `writeNoResponse`。
- 当前 iOS 插件不会自动分包。超过单次写入长度上限时，会调用 `fail` 和 `complete`，需按长度上限与设备协议自行分包，详见 [getBLEMTU 的 iOS 注意事项](#getblemtu)。
- 无响应写缺少外设对本次写入的协议层确认。若业务需要确认设备已接收或处理数据，应设计应用层应答机制。


<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.name -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.description -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.compatibility -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.param -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.fileFormats -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.returnValue -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.example -->

<!-- UTSAPIJSON.notifyBLECharacteristicValueChange.tutorial -->

### 注意事项

- 先注册 `onBLECharacteristicValueChange`，再传入 `state: true` 开启通知；特征值需支持 `notify` 或 `indicate`。
- 开启成功表示通知配置完成，不代表外设会立即发送数据；是否上报、何时上报由设备协议决定。
- 不再需要通知时传入 `state: false`。断线重连后如需继续接收通知，应重新发现服务和特征值并再次开启通知。


<!-- UTSAPIJSON.onBLECharacteristicValueChange.name -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.description -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.compatibility -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.param -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.fileFormats -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.returnValue -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.example -->

<!-- UTSAPIJSON.onBLECharacteristicValueChange.tutorial -->


<!-- UTSAPIJSON.offBLECharacteristicValueChange.name -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.description -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.compatibility -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.param -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.fileFormats -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.returnValue -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.example -->

<!-- UTSAPIJSON.offBLECharacteristicValueChange.tutorial -->


<!-- UTSAPIJSON.bluetooth-bluetooth-ble.example -->


<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->
