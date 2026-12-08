#!/usr/bin/env node

'use strict';

const { main } = require('../lib/create');

main(process.argv.slice(2)).catch((error) => {
  console.error(`\n创建失败：${error.message}`);
  process.exitCode = 1;
});
