import './style.css';
import {
  DEFAULT_GREETING,
  readGreetingFromUrl,
  buildShareUrl,
  buildWhatsAppCopy,
  buildWhatsAppHref,
  sanitizeText,
} from './personalization.js';
import { buildWishWallItems, saveUserWish } from './wishWall.js';
import {
  AVATAR_STYLES,
  OUTFIT_COLORS,
  SKIN_TONES,
  ACCESSORIES,
  loadAvatarPrefs,
  saveAvatarPrefs,
  processAvatarPhotoFile,
} from './avatarPrefs.js';
import { createGalaAudio } from './audio.js';
import { createGalaScene } from './scene/galaScene.js';

const $ = (id) => document.getElementById(id);

const initialGreeting = readGreetingFromUrl();
const state = {
  greeting: initialGreeting,
  avatarName: initialGreeting.hasCustomTo ? initialGreeting.to.slice(0, 22) : 'Guest',
  avatarPrefs: loadAvatarPrefs(),
  cameraMode: 'walk',
  entered: false,
  wishes: buildWishWallItems(initialGreeting),
};

const audioApi = createGalaAudio();
let sceneApi = null;
let toastTimer = null;

function syncAudioButtonUI() {
  const muted = audioApi.isMuted();
  const btn = $('toggle-audio-btn');
  btn.classList.toggle('active', !muted);
  btn.setAttribute('aria-pressed', String(!muted));
  $('audio-icon-on').classList.toggle('hidden', muted);
  $('audio-icon-off').classList.toggle('hidden', !muted);
  $('audio-label').textContent = muted ? 'Muted' : 'Music';
}

function showToast(text) {
  const toast = $('toast');
  toast.textContent = text;
  toast.classList.remove('hidden');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.add('hidden');
  }, 2400);
}

function updateAvatarNameUI(name) {
  const clean = sanitizeText(name, 22) || 'Guest';
  state.avatarName = clean;
  $('avatar-pill-name').textContent = clean;
  $('entry-avatar-name').value = clean === 'Guest' ? '' : clean;
  $('studio-name-input').value = clean === 'Guest' ? '' : clean;
  $('studio-photo-initial').textContent = (clean[0] || 'G').toUpperCase();
  sceneApi?.setAvatarName(clean);
}

function updateAvatarPhotoUI() {
  const url = state.avatarPrefs.photoDataUrl;
  const pillImg = $('avatar-pill-photo');
  const pillDot = $('avatar-pill-dot');
  const studioImg = $('studio-photo-img');
  const studioInitial = $('studio-photo-initial');
  const removeBtn = $('remove-photo-btn');

  if (url) {
    pillImg.src = url;
    pillImg.classList.remove('hidden');
    pillDot.classList.add('hidden');

    studioImg.src = url;
    studioImg.classList.remove('hidden');
    studioInitial.classList.add('hidden');
    removeBtn.classList.remove('hidden');
  } else {
    pillImg.classList.add('hidden');
    pillDot.classList.remove('hidden');

    studioImg.classList.add('hidden');
    studioInitial.classList.remove('hidden');
    studioInitial.textContent = (state.avatarName[0] || 'G').toUpperCase();
    removeBtn.classList.add('hidden');
  }
}

function applyAvatarPrefsLive(nextPartial) {
  state.avatarPrefs = { ...state.avatarPrefs, ...nextPartial };
  saveAvatarPrefs(state.avatarPrefs);
  updateAvatarPhotoUI();
  renderStudioSelectors();
  sceneApi?.setAvatarPrefs(state.avatarPrefs);
}

function renderStudioSelectors() {
  const styleRow = $('studio-style-options');
  styleRow.innerHTML = '';
  AVATAR_STYLES.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `seg-btn${state.avatarPrefs.style === opt.id ? ' active' : ''}`;
    btn.textContent = opt.label;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(state.avatarPrefs.style === opt.id));
    btn.addEventListener('click', () => applyAvatarPrefsLive({ style: opt.id }));
    styleRow.appendChild(btn);
  });

  const outfitRow = $('studio-outfit-options');
  outfitRow.innerHTML = '';
  OUTFIT_COLORS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn${state.avatarPrefs.outfit === opt.id ? ' active' : ''}`;
    btn.style.background = opt.hex;
    btn.title = opt.label;
    btn.setAttribute('aria-label', opt.label);
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(state.avatarPrefs.outfit === opt.id));
    btn.addEventListener('click', () => applyAvatarPrefsLive({ outfit: opt.id }));
    outfitRow.appendChild(btn);
  });

  const skinRow = $('studio-skin-options');
  skinRow.innerHTML = '';
  SKIN_TONES.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn${state.avatarPrefs.skin === opt.id ? ' active' : ''}`;
    btn.style.background = opt.hex;
    btn.title = opt.label;
    btn.setAttribute('aria-label', opt.label);
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(state.avatarPrefs.skin === opt.id));
    btn.addEventListener('click', () => applyAvatarPrefsLive({ skin: opt.id }));
    skinRow.appendChild(btn);
  });

  const accRow = $('studio-accessory-options');
  accRow.innerHTML = '';
  ACCESSORIES.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `seg-btn${state.avatarPrefs.accessory === opt.id ? ' active' : ''}`;
    btn.textContent = opt.label;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(state.avatarPrefs.accessory === opt.id));
    btn.addEventListener('click', () => applyAvatarPrefsLive({ accessory: opt.id }));
    accRow.appendChild(btn);
  });
}

function openAvatarStudio() {
  // If clicked from the Entry screen, enter the 3D scene immediately so the
  // 3-column screen (Avatar Left | Message Center | Customize Right) shines!
  if (!state.entered) {
    state.entered = true;
    const chosenName = sanitizeText($('entry-avatar-name').value, 22);
    if (chosenName) updateAvatarNameUI(chosenName);
    else updateAvatarNameUI(state.avatarName);
    $('entry-overlay').classList.add('hidden');
    $('hud').classList.remove('hidden');
    sceneApi?.playEntrance();
    audioApi.start();
    syncAudioButtonUI();
  }

  renderStudioSelectors();
  updateAvatarPhotoUI();
  $('studio-name-input').value = state.avatarName === 'Guest' ? '' : state.avatarName;
  document.body.classList.add('studio-open');
  $('avatar-backdrop').classList.remove('hidden');
  $('avatar-message-box').classList.remove('hidden');
  $('avatar-modal').classList.remove('hidden');

  // Swing camera so avatar stands cleanly on the LEFT side beside the center message box
  sceneApi?.focusAvatarFront({ sideLayout: window.innerWidth > 780 });
}

function closeAvatarStudio() {
  document.body.classList.remove('studio-open');
  $('avatar-backdrop').classList.add('hidden');
  $('avatar-message-box').classList.add('hidden');
  $('avatar-modal').classList.add('hidden');
  if (state.entered && state.cameraMode === 'walk') {
    sceneApi?.setCameraMode('walk');
  }
}

function applyGreetingToUI(greeting) {
  const toLabel = greeting.to || DEFAULT_GREETING.to;
  const fromLabel = greeting.from || DEFAULT_GREETING.from;
  const msgLabel = greeting.msg || DEFAULT_GREETING.msg;

  document.title = greeting.hasCustomTo
    ? `Happy New Year 2027, ${toLabel}! — Golden Gala Metaverse`
    : 'Happy New Year 2027 — Golden Gala Metaverse';

  $('entry-eyebrow').textContent = greeting.hasCustomFrom
    ? `A 2027 Gala Invitation from ${fromLabel}`
    : 'A Private 2027 Gala Invitation';
  $('entry-recipient').textContent = `${toLabel},`;
  $('entry-message').textContent = msgLabel;
  $('entry-sender').textContent = `— ${fromLabel}`;

  $('card-to').textContent = `${toLabel},`;
  $('card-body').textContent = msgLabel;
  $('card-from').textContent = `— ${fromLabel}`;

  $('studio-msg-to').textContent = `${toLabel},`;
  $('studio-msg-body').textContent = msgLabel;
  $('studio-msg-from').textContent = `— ${fromLabel}`;

  $('fallback-message').textContent = msgLabel;
  $('fallback-from').textContent = `— ${fromLabel}`;

  if (greeting.hasCustomTo) {
    $('entry-avatar-name').value = greeting.to.slice(0, 22);
  }
}

function showWishInspector(wish) {
  const card = $('wish-inspector');
  if (!wish) {
    card.classList.add('hidden');
    return;
  }

  $('wish-inspector-badge').textContent = wish.isFeatured
    ? '✦ Featured 2027 Wish'
    : wish.isUserWish
      ? '✦ Pinned on Your Wish Wall'
      : '✦ 2027 Wish Wall';
  $('wish-inspector-body').textContent = `"${wish.text}"`;
  $('wish-inspector-author').textContent =
    wish.isFeatured && wish.to
      ? `For ${wish.to} · — ${wish.author}`
      : `— ${wish.author}`;
  card.classList.remove('hidden');
}

function getDraftGreeting() {
  return {
    to: sanitizeText($('input-to').value, 40),
    from: sanitizeText($('input-from').value, 40),
    msg: sanitizeText($('input-msg').value, 220),
  };
}

function refreshShareCreator() {
  const rawMsg = $('input-msg').value;
  $('msg-count').textContent = `${rawMsg.length} / 220`;

  const draft = getDraftGreeting();
  const shareUrl = buildShareUrl(draft);
  const waText = buildWhatsAppCopy(draft, shareUrl);
  const waHref = buildWhatsAppHref(draft, shareUrl);

  $('generated-link').value = shareUrl;
  $('whatsapp-text-preview').textContent = waText;
  $('whatsapp-share-link').href = waHref;
}

function openShareDrawer() {
  if (!$('share-drawer').dataset.initialized) {
    $('input-to').value = state.greeting.hasCustomTo ? state.greeting.to : '';
    $('input-from').value = state.greeting.hasCustomFrom ? state.greeting.from : '';
    $('input-msg').value = state.greeting.hasCustomMsg
      ? state.greeting.msg
      : DEFAULT_GREETING.msg;
    $('share-drawer').dataset.initialized = 'true';
  }
  refreshShareCreator();
  $('share-backdrop').classList.remove('hidden');
  $('share-drawer').classList.remove('hidden');
  $('input-to').focus();
}

function closeShareDrawer() {
  $('share-backdrop').classList.add('hidden');
  $('share-drawer').classList.add('hidden');
}

function openWishModal() {
  $('wish-author-input').value =
    state.avatarName !== 'Guest' ? state.avatarName : '';
  $('wish-char-count').textContent = `${$('wish-text-input').value.length} / 180`;
  $('wish-backdrop').classList.remove('hidden');
  $('wish-modal').classList.remove('hidden');
  $('wish-text-input').focus();
}

function closeWishModal() {
  $('wish-backdrop').classList.add('hidden');
  $('wish-modal').classList.add('hidden');
}

function setupJoystick() {
  const base = $('joystick-base');
  const knob = $('joystick-knob');
  const maxRadius = 28;
  let activePointerId = null;

  const updateFromClientPos = (clientX, clientY) => {
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    sceneApi?.setJoystickVector(dx / maxRadius, -dy / maxRadius);
  };

  const reset = () => {
    activePointerId = null;
    knob.style.transform = 'translate(-50%, -50%)';
    sceneApi?.setJoystickVector(0, 0);
  };

  base.addEventListener('pointerdown', (e) => {
    activePointerId = e.pointerId;
    base.setPointerCapture?.(e.pointerId);
    updateFromClientPos(e.clientX, e.clientY);
  });

  base.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointerId) return;
    updateFromClientPos(e.clientX, e.clientY);
  });

  base.addEventListener('pointerup', (e) => {
    if (e.pointerId === activePointerId) reset();
  });

  base.addEventListener('pointercancel', reset);
  base.addEventListener('lostpointercapture', reset);
}

function setupWebGL() {
  const container = $('scene-container');
  try {
    sceneApi = createGalaScene(container, {
      avatarName: state.avatarName,
      avatarPrefs: state.avatarPrefs,
      wishes: state.wishes,
      onNearbyWish: (wish) => {
        showWishInspector(wish);
      },
      onSelectWish: (wish) => {
        showWishInspector(wish);
        audioApi.playChime();
      },
      onFirework: () => {
        audioApi.playFireworkSound();
      },
      onCelebrate: () => {
        audioApi.playChime();
      },
      onGuestGreet: (name, greeting) => {
        audioApi.playChime();
        showToast(`✨ ${name}: "${greeting}"`);
      },
    });
  } catch (err) {
    console.error('WebGL scene initialization failed:', err);
    $('entry-overlay').classList.add('hidden');
    $('hud').classList.add('hidden');
    $('webgl-fallback').classList.remove('hidden');
  }
}

function setModeUI(mode) {
  state.cameraMode = mode;
  const isWalk = mode === 'walk';
  const btn = $('toggle-mode-btn');
  btn.classList.toggle('active', isWalk);
  btn.setAttribute('aria-pressed', String(isWalk));
  $('mode-label').textContent = isWalk ? 'Walk' : 'Orbit';
  $('joystick-zone').classList.toggle('hidden-mode', !isWalk);
  $('controls-hint').style.opacity = isWalk ? '1' : '0';
  sceneApi?.setCameraMode(mode);
}

function initEvents() {
  // Entry customize avatar button
  $('entry-customize-btn').addEventListener('click', openAvatarStudio);

  // Enter metaverse as avatar
  $('enter-btn').addEventListener('click', () => {
    if (state.entered) return;
    state.entered = true;
    const chosenName = sanitizeText($('entry-avatar-name').value, 22);
    if (chosenName) updateAvatarNameUI(chosenName);
    else updateAvatarNameUI(state.avatarName);

    const overlay = $('entry-overlay');
    overlay.classList.add('leaving');
    $('hud').classList.remove('hidden');
    sceneApi?.playEntrance();
    audioApi.start();
    syncAudioButtonUI();
    window.setTimeout(() => {
      overlay.classList.add('hidden');
    }, 860);
  });

  // Avatar Studio open / close / live editing
  $('avatar-pill').addEventListener('click', openAvatarStudio);
  $('close-avatar-btn').addEventListener('click', closeAvatarStudio);
  $('avatar-backdrop').addEventListener('click', closeAvatarStudio);
  $('save-avatar-btn').addEventListener('click', () => {
    closeAvatarStudio();
    showToast('Character saved ✨');
  });

  $('studio-name-input').addEventListener('input', () => {
    const val = sanitizeText($('studio-name-input').value, 22) || 'Guest';
    state.avatarName = val;
    $('avatar-pill-name').textContent = val;
    $('entry-avatar-name').value = val === 'Guest' ? '' : val;
    $('studio-photo-initial').textContent = (val[0] || 'G').toUpperCase();
    sceneApi?.setAvatarName(val);
  });

  $('avatar-photo-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processAvatarPhotoFile(file);
      applyAvatarPrefsLive({ photoDataUrl: dataUrl });
      showToast('Face photo added to your avatar ✨');
    } catch (err) {
      showToast(err.message || 'Could not load photo');
    } finally {
      e.target.value = '';
    }
  });

  $('remove-photo-btn').addEventListener('click', () => {
    applyAvatarPrefsLive({ photoDataUrl: '' });
    showToast('Photo removed');
  });

  // Audio toggle
  $('toggle-audio-btn').addEventListener('click', () => {
    const muted = audioApi.toggleMute();
    syncAudioButtonUI();
    if (!muted) audioApi.playChime();
    showToast(muted ? 'Music muted' : 'Golden Gala music playing 🎵');
  });

  // Safety net: resume audio smoothly on any user gesture if browser suspended it
  window.addEventListener(
    'pointerdown',
    () => {
      if (state.entered && !audioApi.isMuted() && audioApi.getState().contextState !== 'running') {
        audioApi.start();
      }
    },
    { passive: true }
  );

  // Greeting card toggle
  $('close-message-btn').addEventListener('click', () => {
    $('message-card').classList.add('collapsed');
    $('toggle-message-btn').classList.remove('active');
  });

  $('toggle-message-btn').addEventListener('click', () => {
    const card = $('message-card');
    const isCollapsed = card.classList.toggle('collapsed');
    $('toggle-message-btn').classList.toggle('active', !isCollapsed);
  });

  // Wish inspector close
  $('close-wish-inspector-btn').addEventListener('click', () => {
    showWishInspector(null);
    sceneApi?.clearActiveWish();
  });

  // Walk / Orbit camera toggle
  $('toggle-mode-btn').addEventListener('click', () => {
    const next = state.cameraMode === 'walk' ? 'orbit' : 'walk';
    setModeUI(next);
    showToast(
      next === 'walk'
        ? 'Walk mode: explore as your avatar'
        : 'Orbit mode: overview around 2027'
    );
  });

  // Fireworks
  $('fireworks-btn').addEventListener('click', () => {
    sceneApi?.launchFireworkShow(5);
    audioApi.playFireworkSound();
    window.setTimeout(() => audioApi.playFireworkSound(), 280);
    showToast('Golden fireworks launched ✨');
  });

  // Pin a Wish modal
  $('open-wish-btn').addEventListener('click', openWishModal);
  $('close-wish-btn').addEventListener('click', closeWishModal);
  $('wish-backdrop').addEventListener('click', closeWishModal);

  $('wish-text-input').addEventListener('input', () => {
    $('wish-char-count').textContent = `${$('wish-text-input').value.length} / 180`;
  });

  $('wish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const author = sanitizeText($('wish-author-input').value, 28) || state.avatarName || 'Guest';
    const text = sanitizeText($('wish-text-input').value, 180);
    if (!text) {
      showToast('Write a short 2027 wish first ✨');
      $('wish-text-input').focus();
      return;
    }

    const saved = saveUserWish({ author, text });
    if (saved) {
      updateAvatarNameUI(author);
      state.wishes = buildWishWallItems(state.greeting);
      sceneApi?.setWishes(state.wishes, { focusId: saved.id });
      showWishInspector(saved);
      audioApi.playChime();
      $('wish-text-input').value = '';
      closeWishModal();
      showToast('Wish pinned to the 3D pavilion 🏮');
    }
  });

  // Share creator drawer
  $('open-share-btn').addEventListener('click', openShareDrawer);
  $('fallback-share-btn').addEventListener('click', openShareDrawer);
  $('close-share-btn').addEventListener('click', closeShareDrawer);
  $('share-backdrop').addEventListener('click', closeShareDrawer);

  ['input-to', 'input-from', 'input-msg'].forEach((id) => {
    $(id).addEventListener('input', refreshShareCreator);
  });

  $('copy-link-btn').addEventListener('click', async () => {
    const url = $('generated-link').value;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Personalized link copied!');
    } catch {
      $('generated-link').select();
      document.execCommand('copy');
      showToast('Personalized link copied!');
    }
  });

  $('preview-here-btn').addEventListener('click', () => {
    const draft = getDraftGreeting();
    const shareUrl = buildShareUrl(draft);
    window.history.replaceState({}, '', shareUrl);
    state.greeting = readGreetingFromUrl(new URL(shareUrl).search);
    applyGreetingToUI(state.greeting);
    if (state.greeting.hasCustomTo) {
      updateAvatarNameUI(state.greeting.to);
    }
    state.wishes = buildWishWallItems(state.greeting);
    sceneApi?.setWishes(state.wishes, { focusId: 'featured-greeting' });
    $('message-card').classList.remove('collapsed');
    $('toggle-message-btn').classList.add('active');
    closeShareDrawer();
    showToast('Previewing your personalized 2027 gala');
  });

  if (typeof navigator.share === 'function') {
    const nativeBtn = $('native-share-btn');
    nativeBtn.classList.remove('hidden');
    nativeBtn.addEventListener('click', async () => {
      const draft = getDraftGreeting();
      const url = buildShareUrl(draft);
      try {
        await navigator.share({
          title: 'Happy New Year 2027 — Golden Gala Metaverse',
          text: buildWhatsAppCopy(draft, url),
          url,
        });
      } catch {
        // User dismissed share sheet
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('avatar-modal').classList.contains('hidden')) closeAvatarStudio();
      if (!$('share-drawer').classList.contains('hidden')) closeShareDrawer();
      if (!$('wish-modal').classList.contains('hidden')) closeWishModal();
    }
  });

  setupJoystick();
}

applyGreetingToUI(state.greeting);
$('avatar-pill-name').textContent = state.avatarName;
updateAvatarPhotoUI();
syncAudioButtonUI();
setupWebGL();
initEvents();
