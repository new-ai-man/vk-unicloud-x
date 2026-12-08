// Dao 2.0版本

const { BaseDao, Tables } = require('../base.js');

/**
 * 反馈表的数据库操作
 * @class FeedbackDao
 * @extends BaseDao
 */
class FeedbackDao extends BaseDao {
  constructor(obj) {
    super(obj);
    this.tableName = Tables.feedback;
  }

  /**
   * 注意：基本的CRUD方法已经在BaseDao中实现，如果没有特殊业务逻辑，可以不用重写
   * 基本调用示例：

  // 查询单条记录
  let feedbackInfo = await vk.daoCenter.feedbackDao.findById(id);

  // 根据条件查询单条记录
  let feedbackInfo = await vk.daoCenter.feedbackDao.findByWhereJson({

  });

  // 添加记录
  await vk.daoCenter.feedbackDao.add(dataJson);

  // 查询列表
  res = await vk.daoCenter.feedbackDao.select({
    pageIndex: 1,
    pageSize: 20,
    getCount: false,
    whereJson: {

    },
    sortArr: [{ name: "_add_time", type: "desc" }]
  });

  // 删除记录
  await vk.daoCenter.feedbackDao.deleteById(id);

   */
}

module.exports = FeedbackDao;
