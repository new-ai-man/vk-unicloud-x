# 配置环境变量@cli-env

把 `cli` 加入环境变量后，就可以在任意目录、任意终端直接调用 `cli`，而无需输入绝对路径。

## macOS@macos

下面的示例以 HBuilder V 安装路径为例。修改前请先确认 shell 类型，打开终端执行 `echo $SHELL`。

### 方法 1：添加环境变量@macos-path

> **警告：** 修改环境变量时请**慎重**、**仔细**，没有经验建议使用下面更简单的方法。

如果 shell 是 `bash`，编辑 `~/.bash_profile`；如果是 `zsh`，编辑 `~/.zprofile`，加入：

```shell
export HBUILDERV_HOME=/Applications/HBuilderV.app/Contents/Resources/app/bin/
export PATH=$HBUILDERV_HOME:$PATH
```

### 方法 2：创建别名@macos-alias

```shell
# shell 类型：bash
echo "alias cli='/Applications/HBuilderV.app/Contents/Resources/app/bin/cli'" >> ~/.bashrc && source ~/.bashrc

# shell 类型：zsh
echo "alias cli='/Applications/HBuilderV.app/Contents/Resources/app/bin/cli'" >> ~/.zshrc && source ~/.zshrc
```

### 方法 3：创建软链接@macos-link

```shell
ln -s /Applications/HBuilderV.app/Contents/Resources/app/bin/cli /usr/local/bin/cli
```

## Windows@windows

1. 复制 HBuilder V 安装目录下 `bin` 目录的路径；
2. 右键「此电脑」→「属性」→「高级系统设置」→「环境变量」；
3. 在【用户变量】中选中 `Path` 并点击【编辑】，把该路径加入其中。
