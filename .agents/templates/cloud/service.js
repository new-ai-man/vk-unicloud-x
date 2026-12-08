'use strict';
let vk = uniCloud.vk; // 全局 vk 实例

/**
 * 权限注意：访问以下链接查看
 * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#内置权限
 */
const cloudObject = {
  isCloudObject: true, // 标记为云对象模式
  _before: async function () {
    vk = this.vk; // 将 vk 定义为全局对象
  },
  _after: async function (options) {
    let { err, res } = options;
    if (err) {
      if (err instanceof Error) {
        return; // 如果是 Error 类型，直接 return，不处理
      }
      return err;
    }
    return res;
  },

  /**
   * 列表（公开接口）
   * @url __SERVICE__.pub_list 前端调用的 url 参数地址
   */
  pub_list: async function (data = {}) {
    let res = { code: 0, msg: '' };
    let pageIndex = Number.isInteger(data.pageIndex) && data.pageIndex > 0 ? data.pageIndex : 1;
    let pageSize = Number.isInteger(data.pageSize) && data.pageSize > 0 ? Math.min(data.pageSize, 50) : 10;

    // 业务逻辑开始-----------------------------------------------------------
    const result = await vk.daoCenter.__DAO_KEY__.select({
      pageIndex,
      pageSize,
      getCount: false,
      whereJson: {},
      fieldJson: {
        _id: 1,
        content: 1,
        _add_time: 1,
      },
      sortArr: [{ name: '_add_time', type: 'desc' }],
    });
    res.rows = Array.isArray(result.rows) ? result.rows : [];
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },

  /**
   * 提交（公开接口；真实业务可改成需要登录的 submit）
   * @url __SERVICE__.pub_submit 前端调用的 url 参数地址
   */
  pub_submit: async function (data = {}) {
    let content = typeof data.content === 'string' ? data.content.trim() : '';
    if (content.length === 0) {
      return { code: -1, msg: '内容不能为空' };
    }
    if ([...content].length > 200) {
      return { code: -1, msg: '内容不能超过200字' };
    }

    let { uid } = this.getClientInfo();
    // 业务逻辑开始-----------------------------------------------------------
    await vk.daoCenter.__DAO_KEY__.add({
      user_id: uid || '',
      content,
    });
    // 业务逻辑结束-----------------------------------------------------------
    return { code: 0, msg: '提交成功' };
  },
};

module.exports = cloudObject;
