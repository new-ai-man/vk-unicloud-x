// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 邮件处理日志表的数据库操作
 * @class MailLogDao
 * @extends BaseDao
 */
class MailLogDao extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.mailLog;
  }

  /**
   * 写一条日志，日志失败不影响主流程
   * @param {Object} dataJson 日志内容
   */
  async write(dataJson = {}) {
    try {
      await this.add(dataJson);
    } catch (err) {
      console.error('mail log write error', err);
    }
  }
}

module.exports = MailLogDao;
