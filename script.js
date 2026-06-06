(() => {
  const root = document.documentElement;
  const frame = document.getElementById('posterFrame');
  const button = document.getElementById('enableMotion');
  const label = document.getElementById('buttonLabel');
  const hint = document.getElementById('interactionHint');

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let motionEnabled = false;
  let hasOrientationData = false;
  let rafId = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function setTarget(x, y) {
    targetX = clamp(x, -18, 18);
    targetY = clamp(y, -18, 18);
    frame.classList.add('is-active');
  }

  function render() {
    currentX += (targetX - currentX) * 0.135;
    currentY += (targetY - currentY) * 0.135;

    const shineX = clamp(50 + currentX * 2.8, 4, 96);
    const shineY = clamp(47 + currentY * 2.45, 4, 96);
    const intensity = Math.min(1, (Math.abs(currentX) + Math.abs(currentY)) / 20 + 0.28);

    root.style.setProperty('--x', currentX.toFixed(3));
    root.style.setProperty('--y', currentY.toFixed(3));
    root.style.setProperty('--shine-x', `${shineX.toFixed(2)}%`);
    root.style.setProperty('--shine-y', `${shineY.toFixed(2)}%`);
    root.style.setProperty('--intensity', intensity.toFixed(3));

    rafId = requestAnimationFrame(render);
  }

  function pointerMove(event) {
    if (motionEnabled && hasOrientationData) return;
    const rect = frame.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTarget((px - 0.5) * 36, (py - 0.5) * 36);
  }

  function pointerLeave() {
    if (motionEnabled && hasOrientationData) return;
    targetX = 0;
    targetY = 0;
    frame.classList.remove('is-active');
  }

  function orientationMove(event) {
    if (!motionEnabled || event.gamma == null || event.beta == null) return;
    hasOrientationData = true;
    const x = clamp(event.gamma / 1.7, -18, 18);
    const y = clamp((event.beta - 42) / 2.15, -18, 18);
    setTarget(x, y);
    hint.textContent = '陀螺仪已启用';
  }

  async function enableMotion() {
    try {
      if (typeof DeviceOrientationEvent === 'undefined') {
        label.textContent = '使用触控预览';
        hint.textContent = '当前设备不支持陀螺仪，移动鼠标或手指预览';
        return;
      }

      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== 'granted') throw new Error('permission denied');
      }

      if (!motionEnabled) {
        window.addEventListener('deviceorientation', orientationMove, true);
        motionEnabled = true;
        button.setAttribute('aria-pressed', 'true');
        label.textContent = '陀螺仪已开启';
        hint.textContent = '倾斜手机查看强视差与闪光变化';
      }
    } catch (error) {
      button.setAttribute('aria-pressed', 'false');
      label.textContent = '重新开启';
      hint.textContent = '未获得陀螺仪权限，可使用触控预览';
    }
  }

  frame.addEventListener('pointermove', pointerMove);
  frame.addEventListener('pointerleave', pointerLeave);
  frame.addEventListener('pointercancel', pointerLeave);
  button.addEventListener('click', enableMotion);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      render();
    }
  });

  render();
})();
