// vite 的 ?raw 导入把文件内容作为字符串引入。
// ng-packagr 阶段按外部依赖透传（@angular/material 是 dependency），外层 vite 二次打包时内联。
declare module '*.css?raw' {
  const css: string;
  export default css;
}
