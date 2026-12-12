// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 邮件的数据库操作
 * @class MailMessageDao
 * @extends BaseDao
 */
class MailMessageDao extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.mailMessage;
  }
}

module.exports = MailMessageDao;
