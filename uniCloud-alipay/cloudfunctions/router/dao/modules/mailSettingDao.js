// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 邮件偏好设置表的数据库操作
 * @class MailSettingDao
 * @extends BaseDao
 */
class MailSettingDao extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.mailSetting;
  }
}

module.exports = MailSettingDao;
