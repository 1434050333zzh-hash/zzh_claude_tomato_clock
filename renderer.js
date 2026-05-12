// 番茄钟配置
const WORK_TIME = 25 * 60; // 25分钟
const BREAK_TIME = 5 * 60; // 5分钟

// 状态变量
let totalTime = WORK_TIME;
let remainingTime = WORK_TIME;
let timerInterval = null;
let isRunning = false;
let isWorkMode = true;
let pomodoroCount = 0;

// DOM 元素
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const workModeBtn = document.getElementById('workMode');
const breakModeBtn = document.getElementById('breakMode');
const countEl = document.getElementById('count');
const progressEl = document.querySelector('.progress-ring-progress');
const container = document.querySelector('.container');

// 圆形进度条
const circle = progressEl;
const radius = circle.r.baseVal.value;
const circumference = 2 * Math.PI * radius;

circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = 0;

function setProgress(percent) {
  const offset = circumference - (percent / 100) * circumference;
  circle.style.strokeDashoffset = offset;
}

// 格式化时间
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return {
    minutes: mins.toString().padStart(2, '0'),
    seconds: secs.toString().padStart(2, '0')
  };
}

// 更新显示
function updateDisplay() {
  const time = formatTime(remainingTime);
  minutesEl.textContent = time.minutes;
  secondsEl.textContent = time.seconds;

  // 更新进度条
  const percent = (remainingTime / totalTime) * 100;
  setProgress(percent);
}

// 开始计时
function startTimer() {
  if (isRunning) return;

  isRunning = true;
  startBtn.style.display = 'none';
  pauseBtn.style.display = 'inline-block';

  timerInterval = setInterval(() => {
    remainingTime--;
    updateDisplay();

    if (remainingTime <= 0) {
      completeTimer();
    }
  }, 1000);
}

// 暂停计时
function pauseTimer() {
  if (!isRunning) return;

  isRunning = false;
  clearInterval(timerInterval);
  startBtn.style.display = 'inline-block';
  pauseBtn.style.display = 'none';
}

// 重置计时
function resetTimer() {
  pauseTimer();
  remainingTime = totalTime;
  updateDisplay();
}

// 计时完成
function completeTimer() {
  pauseTimer();

  if (isWorkMode) {
    // 工作完成
    pomodoroCount++;
    countEl.textContent = pomodoroCount;

    // 通知用户
    if (window.electronAPI) {
      window.electronAPI.showNotification('🍅 番茄钟', '工作时间结束！该休息一下了');
    }

    // 自动切换到休息模式
    switchToBreakMode();
  } else {
    // 休息结束
    if (window.electronAPI) {
      window.electronAPI.showNotification('🍅 番茄钟', '休息结束！准备好继续工作了吗');
    }

    // 自动切换到工作模式
    switchToWorkMode();
  }
}

// 切换到工作模式
function switchToWorkMode() {
  isWorkMode = true;
  totalTime = WORK_TIME;
  remainingTime = WORK_TIME;

  workModeBtn.classList.add('active');
  breakModeBtn.classList.remove('active');
  container.classList.remove('break-mode');

  updateDisplay();
}

// 切换到休息模式
function switchToBreakMode() {
  isWorkMode = false;
  totalTime = BREAK_TIME;
  remainingTime = BREAK_TIME;

  workModeBtn.classList.remove('active');
  breakModeBtn.classList.add('active');
  container.classList.add('break-mode');

  updateDisplay();
}

// 事件监听
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
workModeBtn.addEventListener('click', switchToWorkMode);
breakModeBtn.addEventListener('click', switchToBreakMode);

// 初始化
updateDisplay();