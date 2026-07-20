// TD-010 / TC65: XSS — render HTML từ input người dùng không qua escape
import React from "react";

function UserContent({ userInput }) {
  // VULNERABLE: dangerouslySetInnerHTML với dữ liệu chưa sanitize
  return <div dangerouslySetInnerHTML={{ __html: userInput }} />;
}

export default UserContent;
