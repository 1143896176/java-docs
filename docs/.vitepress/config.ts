import { defineConfig } from 'vitepress'
import sidebar from './sidebar.json'

export default defineConfig({
  title: 'Java 全栈笔记',
  description: 'Java 全栈学习笔记 — JavaSE / MySQL / JDBC / JavaWeb / Spring 全家桶 / Vue3 / Linux',
  lang: 'zh-CN',
  lastUpdated: true,
  cleanUrls: true,
  base: '/',
  head: [
    ['meta', { name: 'keywords', content: 'Java, Spring, SpringBoot, MyBatis, Vue3, MySQL, Linux' }],
  ],
  themeConfig: {
    siteTitle: 'Java 全栈笔记',
    nav: [
      { text: '首页', link: '/' },
      { text: 'JavaSE', link: '/01-JavaSE-01-初识Java' },
      { text: 'Spring 全家桶', link: '/10-Spring-Spring' },
      { text: 'Vue3', link: '/15-Vue3-Vue3' },
      { text: 'Compose 知识网', link: '/knowledge/' },
      { text: '知识网门户 ↗', link: '/knowledge-portal/index.html', target: '_blank' },
      { text: '美年可点击原型 ↗', link: '/prototype/meinian/index.html', target: '_blank' },
      { text: '数据库题库', link: '/19-数据库练级题库/题目卷' },
      { text: '语雀原站', link: 'https://www.yuque.com/dujubin/java' },
    ],
    sidebar,
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一章',
      next: '下一章',
    },
    lastUpdatedText: '最后更新',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清除',
            backButtonTitle: '返回',
            noResultsText: '无结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/1143896176/java-docs' },
    ],
    footer: {
      message: '本站内容为 Java 全栈学习笔记整理，仅用于学习用途。',
      copyright: '内容仅用于学习交流',
    },
  },
  markdown: {
    lineNumbers: true,
    image: { lazyLoading: true },
  },
  ignoreDeadLinks: true,
})
