// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 业务表的数据库操作
 * @class __CLASS_NAME__
 * @extends BaseDao
 */
class __CLASS_NAME__ extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.__DAO_KEY__;
  }

  /**
   * 注意：基本 CRUD 已在 BaseDao 中实现；没有特殊业务逻辑时不用重写。
   * 调用示例：
   *   await vk.daoCenter.__DAO_KEY__Dao.findById(id)
   *   await vk.daoCenter.__DAO_KEY__Dao.add(dataJson)
   *   await vk.daoCenter.__DAO_KEY__Dao.select({ pageIndex: 1, pageSize: 20, whereJson: {} })
   */
}

module.exports = __CLASS_NAME__;
