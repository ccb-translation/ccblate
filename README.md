# ccblate

「上一代漫画汉化工具」

## 简介

ccblate是一款在线漫画翻译标号协作工具，意在减少翻译工作交接成本，功能类似[LabelPlus](https://github.com/LabelPlus/LabelPlus)与[萌翻](https://github.com/moeflow-com/moeflow)。

ccblate基于[Serverless at Home](https://backendathome.github.io/)思想，不限后端（backend-agnostic）。只要针对特定后端相应编写数种请求的前端代码，数据就可以存储在任何支持通过API增删改查和上传图片的服务中（TODO：目前接口层高度耦合，只支持GitLab后端）。与之对应的代价是，无法实现任何粒度的权限控制。

因为后端不受控制，前端采用本地优先（local-first），定期或手动向后端同步的模式，利用翻译工作对协作实时性要求较低的特点，保证编辑体验的同时避免被后端限流。

## 使用

访问公开部署的前端：<https://ccb-translation.github.io/ccblate/>。

### 不保存数据

~~不输入凭据，可以游客模式体验各种功能。~~（TODO：还没做）

### 使用GitLab仓库保存数据

1. 在GitLab实例中创建空白项目，勾选**使用自述文件初始化仓库**。
2. 在**设置 > 通用 > 可见性，项目功能，权限**中，确保未勾选**需要验证才能查看媒体文件**（如果可见性为**内部**或**私有**）且已勾选**仓库**。
3. 在**设置 > 访问令牌**中，添加新令牌，角色至少为**Maintainer**，范围勾选**api**（授予对限定范围的项目API的完全读写访问权）。
    * 不能只选择read_repository和write_repository，因为它们只适用于Git命令行，不适用于GitLab API端点。
4. 登录ccblate。

## 开发

```sh
pnpm install
pnpm dev
```

## 致谢

界面设计与交互一部分参考了[LabelPlusFX](https://github.com/Meodinger/LabelPlusFX)([_New](https://github.com/Lost-Swords/LabelPlusFX_New))与[萌翻前端](https://github.com/moeflow-com/moeflow-frontend)，不过没有直接使用其代码。

功能图标来自[Material Design Icons](https://pictogrammers.com/library/mdi/)，有修改。

登录页插图用到了[Sleep Icon Set](https://thenounproject.com/icon/feather-933103/)的图标，有修改。

使用的开源库请参照package.json。
