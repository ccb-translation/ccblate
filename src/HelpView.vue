<script setup lang="ts">
import LinkToHome from './LinkToHome.vue'
import KeyboardShortcut from './KeyboardShortcut.vue'
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li class="active">帮助</li>
	</ol>
	<h1>帮助</h1>
	<h2>全局操作</h2>
	<dl>
		<dt><KeyboardShortcut pc="Ctrl  S" mac="⌘  S" /></dt>
		<dd>立即同步</dd>
		<dt><KeyboardShortcut pc="Ctrl  Z" mac="⌘  Z" /></dt>
		<dd>撤销</dd>
		<dt><KeyboardShortcut pc="Ctrl  Y" mac="⌘  ⇧  Z" /> / <KeyboardShortcut pc="Ctrl  Shift  Z" mac="⌘  Y" /></dt>
		<dd>重做</dd>
	</dl>
	<h2>画布区的操作</h2>
	<dl>
		<dt><KeyboardShortcut pc="V" /> / <KeyboardShortcut pc="Esc" mac="⎋" /></dt>
		<dd>切换到选择工具</dd>
		<dt><KeyboardShortcut pc="1" /> ～ <KeyboardShortcut pc="9" />、<KeyboardShortcut pc="0" /></dt>
		<dd>切换到第 1～10 个分组</dd>
		<dt>左/中/右键拖动</dt>
		<dd>平移画布</dd>
		<dt><KeyboardShortcut pc="Ctrl  +" mac="⌘  +" /></dt>
		<dd>放大</dd>
		<dt><KeyboardShortcut pc="Ctrl  -" mac="⌘  -" /></dt>
		<dd>缩小</dd>
		<dt>鼠标滚轮</dt>
		<dd>滚动或缩放画布（在<RouterLink to="/preferences">偏好设置</RouterLink>中选择）</dd>
		<dt><KeyboardShortcut pc="Ctrl  0" mac="⌘  0" /></dt>
		<dd>缩放到 100%</dd>
	</dl>
	<h3>选择工具</h3>
	<dl>
		<dt>左键点击 / 轻触 画布</dt>
		<dd>选择标号</dd>
		<dt>左键拖动 / 触摸并按住 标号</dt>
		<dd>移动标号</dd>
	</dl>
	<h3>分组工具</h3>
	<dl>
		<dt>左键点击 / 轻触 画布</dt>
		<dd>创建标号</dd>
		<dt>左键点击 / 轻触 标号</dt>
		<dd>修改标号分组</dd>
	</dl>
	<h2>翻译区的操作</h2>
	<dl>
		<dt><KeyboardShortcut pc="Alt  ↑" mac="⌥  ↑" /></dt>
		<dd>向前移动选中标号</dd>
		<dt><KeyboardShortcut pc="Alt  ↓" mac="⌥  ↓" /></dt>
		<dd>向后移动选中标号</dd>
	</dl>
	<h3>校对</h3>
	<p>其他用户编写的翻译后有一复选框，表示当前用户是否已阅读并认可该翻译。</p>
	<dl>
		<dt>认可翻译的场合</dt>
		<dd><p>勾选此复选框。</p></dd>
		<dt>不认可翻译的场合</dt>
		<dd><p>在翻译框中编辑译文。此前的译本可在历史记录中查看。编辑后，因为译文作者已经变为自己，复选框将禁用。</p></dd>
	</dl>
</template>
