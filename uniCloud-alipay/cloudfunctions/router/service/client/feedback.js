'use strict';
let vk = uniCloud.vk; // 全局vk实例

/**
 * 权限注意：访问以下链接查看
 * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#内置权限
 */
const cloudObject = {
  isCloudObject: true, // 标记为云对象模式
  /**
   * 请求前处理，主要用于调用方法之前进行预处理
   * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#before-预处理
   */
  _before: async function () {
    vk = this.vk; // 将vk定义为全局对象
  },
  /**
   * 请求后处理，主要用于处理本次调用方法的返回结果或者抛出的错误
   * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#after-后处理
   */
  _after: async function (options) {
    let { err, res } = options;
    if (err) {
      if (err instanceof Error) {
        return; // 如果是Error类型，直接return;不处理
      }
      return err;
    }
    return res;
  },
  /**
   * 提交反馈（公开接口，未登录也可提交）
   * @url client/feedback.pub_submit 前端调用的url参数地址
   */
  pub_submit: async function (data = {}) {
    let { nickname, content, rating } = data;

    // 反馈内容：trim 后 1-200 字
    if (typeof content !== 'string' || content.trim().length === 0) {
      return { code: -1, msg: '反馈内容不能为空' };
    }
    content = content.trim();
    if ([...content].length > 200) {
      return { code: -1, msg: '反馈内容不能超过200字' };
    }

    // 评分：1-5 的整数
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { code: -1, msg: '评分必须是 1-5' };
    }

    // 昵称：trim 后最多 20 字，空则使用“匿名用户”
    let nicknameStr = typeof nickname === 'string' ? nickname.trim() : '';
    if ([...nicknameStr].length > 20) {
      return { code: -1, msg: '昵称最多20个字' };
    }
    if (nicknameStr.length === 0) nicknameStr = '匿名用户';

    // 未登录也允许提交，此时 uid 为 undefined，存空字符串
    let { uid } = this.getClientInfo();

    // 业务逻辑开始-----------------------------------------------------------
    await vk.daoCenter.feedbackDao.add({
      user_id: uid || '',
      nickname: nicknameStr,
      content,
      rating,
    });
    // 业务逻辑结束-----------------------------------------------------------
    return { code: 0, msg: '提交成功' };
  },
  /**
   * 反馈列表（公开接口，未登录也可查看）
   * @url client/feedback.pub_list 前端调用的url参数地址
   */
  pub_list: async function (data = {}) {
    let { limit } = data;

    // limit 默认 5，范围 1-20，非法值回退 5
    if (!Number.isInteger(limit) || limit < 1 || limit > 20) limit = 5;

    // 业务逻辑开始-----------------------------------------------------------
    const res = await vk.daoCenter.feedbackDao.select({
      pageIndex: 1,
      pageSize: limit,
      getCount: false,
      whereJson: {},
      fieldJson: {
        _id: 1,
        nickname: 1,
        content: 1,
        rating: 1,
        _add_time: 1,
      },
      sortArr: [{ name: '_add_time', type: 'desc' }],
    });
    // 业务逻辑结束-----------------------------------------------------------
    return { code: 0, msg: '', rows: Array.isArray(res.rows) ? res.rows : [] };
  },
};

module.exports = cloudObject;
