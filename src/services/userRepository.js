// TD-018 / TC73 — lớp 2: hàm trung gian, chỉ forward giá trị, không tự làm gì "nguy hiểm" trực tiếp
const { runUserQuery } = require("../db/queryBuilder");

function findUserByRawId(idFromRequest, callback) {
  return runUserQuery(idFromRequest, callback);
}

module.exports = { findUserByRawId };
