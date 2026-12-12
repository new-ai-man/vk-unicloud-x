// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 邮件账号表的数据库操作
 * @class MailAccountDao
 * @extends BaseDao
 */
class MailAccountDao extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.mailAccount;
  }
}

module.exports = MailAccountDao;
