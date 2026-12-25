import part1 from './content/part1.mjs';
import part2 from './content/part2.mjs';
import part3 from './content/part3.mjs';

export default {
  id: 'python',
  title: 'Python 学习站',
  subtitle: '从零基础到能写工具',
  badge: '12 章 · 账号进度同步',
  version: '2.0.0',
  accent: '#3b6ef6',
  accent2: '#f5c518',
  headline: '用 12 章，把 <em>Python</em> 真正用起来',
  intro: '不堆概念，每章只讲最常写的那部分语法，配可直接复制的代码和自测题。登录后学习进度跟着账号走，换设备继续学。',
  chapters: [...part1, ...part2, ...part3],
};
