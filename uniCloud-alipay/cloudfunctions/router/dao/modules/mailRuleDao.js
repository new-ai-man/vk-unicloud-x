// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 邮件规则表的数据库操作
 * @class MailRuleDao
 * @extends BaseDao
 */
class MailRuleDao extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.mailRule;
  }
}

module.exports = MailRuleDao;
