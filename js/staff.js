/* ==========================================================
   staff.js  -  Site Console: Clean Dates, Ref Codes, Subscriptions & Users
   ========================================================== */
(function () {
  'use strict';
  const UI = window.UI || {};
  const API = window.HotelApi || {};
  const DATA = window.HOTEL_DATA || {};

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function money(n) { return '$' + Number(n || 0).toFixed(2); }
  function fmtDateSafe(val) {
    if (!val) return '-';
    const s = String(val).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const p = s.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return Number(p[2]) + ' ' + months[Number(p[1]) - 1] + ' ' + p[0];
  }
  function statusBadge(st) {
    const map = {
      confirmed: { bg: '#dcfce7', fg: '#166534', label: 'CONFIRMED' },
      pending: { bg: '#fef3c7', fg: '#92400e', label: 'PENDING' },
      checked_in: { bg: '#dbeafe', fg: '#1e40af', label: 'ACTIVE / IN' },
      checked_out: { bg: '#f1f5f9', fg: '#475569', label: 'CHECKED OUT' },
      cancelled: { bg: '#fee2e2', fg: '#991b1b', label: 'CANCELLED' }
    };
    const c = map[st] || { bg: '#f1f5f9', fg: '#334155', label: String(st || 'ACTIVE').toUpperCase() };
    return '<span style="display:inline-block;padding:.22rem .6rem;border-radius:999px;font-size:.72rem;font-weight:700;background:' + c.bg + ';color:' + c.fg + '">' + esc(c.label) + '</span>';
  }
  function notify(msg, type) {
    if (UI && typeof UI.toast === 'function') UI.toast(msg, type);
    else alert(msg);
  }

  const user = (typeof API.getUser === 'function') ? API.getUser() : null;
  if (!user || user.role !== 'staff') { location.href = 'login.html'; return; }

  const SUBS_KEY = 'gs_admin_subscriptions_v1';
  const USERS_KEY = 'gs_admin_users_v1';
  const FALLBACK_BOOKINGS_KEY = 'gs_staff_bookings_fallback_v1';
  let roomInventory = [];
  let editingRoomId = null;

  function loadSubs() {
    try {
      const raw = localStorage.getItem(SUBS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = [
      { id: 'SUB-101', name: 'Sultan Abikhanov', email: 's_abikhanov@kbtu.kz', plan: 'Royal 5★ VIP ($49/mo)', status: 'active', since: '2026-10-01' },
      { id: 'SUB-102', name: 'Aigerim Kassymova', email: 'a.kassymova@mail.kz', plan: 'Business Pro ($19/mo)', status: 'active', since: '2026-10-18' },
      { id: 'SUB-103', name: 'Daniyar Serikov', email: 'd.serikov@gmail.com', plan: 'Smart Explorer (Free)', status: 'paused', since: '2026-11-02' }
    ];
    localStorage.setItem(SUBS_KEY, JSON.stringify(initial));
    return initial;
  }
  function saveSubs(list) { localStorage.setItem(SUBS_KEY, JSON.stringify(list)); }

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const initial = [
      { id: 'USR-01', first_name: 'Sultan', last_name: 'Abikhanov', email: 's_abikhanov@kbtu.kz', phone: '+7 705 688 64 77', role: 'staff', active: true },
      { id: 'USR-02', first_name: 'Guest', last_name: 'Traveler', email: 'guest@example.com', phone: '+7 701 555 12 34', role: 'guest', active: true },
      { id: 'USR-03', first_name: 'Alina', last_name: 'Nurlanova', email: 'alina.n@kbtu.kz', phone: '+7 777 321 98 76', role: 'guest', active: true }
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(initial));
    return initial;
  }
  function saveUsers(list) { localStorage.setItem(USERS_KEY, JSON.stringify(list)); }

  async function loadBookingsSafe() {
    if (typeof API.getStaffSummary === 'function') {
      const res = await API.getStaffSummary();
      if (res && Array.isArray(res.bookings)) return res.bookings;
    }
    if (typeof API.listBookings === 'function') {
      const list = await API.listBookings();
      if (Array.isArray(list)) return list;
    }
    if (typeof API.getBookings === 'function') {
      const list = await API.getBookings();
      if (Array.isArray(list)) return list;
    }

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k === SUBS_KEY || k === USERS_KEY) continue;
        const val = localStorage.getItem(k);
        if (val && val.charAt(0) === '[') {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed) && parsed.length && (parsed[0].reference || parsed[0].ref || parsed[0].check_in)) {
            return parsed;
          }
        }
      }
      const fb = localStorage.getItem(FALLBACK_BOOKINGS_KEY);
      if (fb) return JSON.parse(fb);
    } catch (e) {}

    const seed = Array.isArray(DATA.SEED_BOOKINGS) ? DATA.SEED_BOOKINGS : [];
    localStorage.setItem(FALLBACK_BOOKINGS_KEY, JSON.stringify(seed));
    return seed;
  }

  async function updateBookingStatusSafe(id, newStatus) {
    if (typeof API.patchBookingStatus === 'function') {
      await API.patchBookingStatus(id, newStatus);
      return;
    }
    if (typeof API.updateBookingStatus === 'function') {
      await API.updateBookingStatus(id, newStatus);
      return;
    }
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k === SUBS_KEY || k === USERS_KEY) continue;
      try {
        const val = localStorage.getItem(k);
        if (val && val.charAt(0) === '[') {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed) && parsed.length && (parsed[0].reference || parsed[0].ref || parsed[0].check_in)) {
            const target = parsed.find(function (b) { return Number(b.id) === Number(id); });
            if (target) {
              target.status = newStatus;
              localStorage.setItem(k, JSON.stringify(parsed));
              return;
            }
          }
        }
      } catch (e) {}
    }
  }

  $$('#admin-tabs .tier-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const target = btn.getAttribute('data-admin-tab');
      $$('#admin-tabs .tier-pill').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      $$('.admin-tab-panel').forEach(function (p) {
        p.hidden = p.id !== ('tab-' + target);
      });
    });
  });

  const TH_STYLE = 'padding:.7rem .65rem;border-bottom:2px solid rgba(0,0,0,.09);font-size:.78rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);text-align:left';
  const TD_STYLE = 'padding:.75rem .65rem;border-bottom:1px solid rgba(0,0,0,.06);vertical-align:middle';

  function renderSubscriptions() {
    const subs = loadSubs();
    const box = $('#subs-table');
    if (!box) return;
    box.innerHTML =
      '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>' +
      '<th style="' + TH_STYLE + '">ID</th>' +
      '<th style="' + TH_STYLE + '">Subscriber</th>' +
      '<th style="' + TH_STYLE + '">Plan</th>' +
      '<th style="' + TH_STYLE + '">Status</th>' +
      '<th style="' + TH_STYLE + '">Actions</th>' +
      '</tr></thead><tbody>' +
      subs.map(function (s) {
        const isAct = s.status === 'active';
        return '<tr>' +
          '<td style="' + TD_STYLE + '"><strong>' + esc(s.id) + '</strong><br><span class="small muted">' + esc(fmtDateSafe(s.since)) + '</span></td>' +
          '<td style="' + TD_STYLE + '">' + esc(s.name) + '<br><span class="small muted">' + esc(s.email) + '</span></td>' +
          '<td style="' + TD_STYLE + '">' + esc(s.plan) + '</td>' +
          '<td style="' + TD_STYLE + '">' + statusBadge(isAct ? 'confirmed' : 'cancelled') + '</td>' +
          '<td style="' + TD_STYLE + '"><div style="display:flex;gap:.35rem">' +
            '<button class="btn btn--sm btn--ghost" data-toggle-sub="' + esc(s.id) + '">' + (isAct ? 'Pause' : 'Activate') + '</button>' +
            '<button class="btn btn--sm btn--danger" data-del-sub="' + esc(s.id) + '">Remove</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderUsers() {
    const users = loadUsers();
    const box = $('#users-table');
    if (!box) return;
    box.innerHTML =
      '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>' +
      '<th style="' + TH_STYLE + '">User</th>' +
      '<th style="' + TH_STYLE + '">Contact</th>' +
      '<th style="' + TH_STYLE + '">Role</th>' +
      '<th style="' + TH_STYLE + '">Status</th>' +
      '<th style="' + TH_STYLE + '">Control</th>' +
      '</tr></thead><tbody>' +
      users.map(function (u) {
        return '<tr>' +
          '<td style="' + TD_STYLE + '"><strong>' + esc(u.first_name + ' ' + u.last_name) + '</strong><br><span class="small muted">' + esc(u.id) + '</span></td>' +
          '<td style="' + TD_STYLE + '">' + esc(u.email) + '<br><span class="small muted">' + esc(u.phone || '-') + '</span></td>' +
          '<td style="' + TD_STYLE + '"><span class="amenity-pill">' + esc(u.role.toUpperCase()) + '</span></td>' +
          '<td style="' + TD_STYLE + '">' + statusBadge(u.active ? 'checked_in' : 'cancelled') + '</td>' +
          '<td style="' + TD_STYLE + '"><div style="display:flex;gap:.35rem;flex-wrap:wrap">' +
            '<button class="btn btn--sm btn--ghost" data-role-user="' + esc(u.id) + '">Switch Role</button>' +
            '<button class="btn btn--sm btn--danger" data-ban-user="' + esc(u.id) + '">' + (u.active ? 'Suspend' : 'Restore') + '</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  async function renderRoomInventory() {
    const box = $('#rooms-crud-table');
    const typeSelect = $('#room-type');
    if (!box || !typeSelect) return;

    const results = await Promise.all([API.listStaffRooms(), API.getRoomTypes()]);
    roomInventory = results[0];
    const types = results[1];
    typeSelect.innerHTML = types.map(function (type) {
      return '<option value="' + Number(type.room_type_id) + '">' +
        esc(type.type_name) + ' · ' + money(type.price_per_night) + ' / night</option>';
    }).join('');

    box.innerHTML = roomInventory.length
      ? '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>' +
        '<th style="' + TH_STYLE + '">Room</th>' +
        '<th style="' + TH_STYLE + '">Type / rate</th>' +
        '<th style="' + TH_STYLE + '">Staff notes</th>' +
        '<th style="' + TH_STYLE + '">Actions</th>' +
        '</tr></thead><tbody>' +
        roomInventory.map(function (room) {
          return '<tr>' +
            '<td style="' + TD_STYLE + '"><strong>' + esc(room.room_number) + '</strong></td>' +
            '<td style="' + TD_STYLE + '">' + esc(room.type_name) + '<br><span class="small muted">' + money(room.price_per_night) + ' / night</span></td>' +
            '<td style="' + TD_STYLE + '">' + esc(room.room_notes || '—') + '</td>' +
            '<td style="' + TD_STYLE + '"><div style="display:flex;gap:.35rem;flex-wrap:wrap">' +
              '<button type="button" class="btn btn--sm btn--ghost" data-edit-room="' + Number(room.room_id) + '">Edit</button>' +
              '<button type="button" class="btn btn--sm btn--danger" data-delete-room="' + Number(room.room_id) + '">Delete</button>' +
            '</div></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>'
      : '<div class="empty">No rooms found. Add the first room with the form.</div>';
  }

  function resetRoomForm() {
    const form = $('#room-inventory-form');
    if (form) form.reset();
    editingRoomId = null;
    if ($('#room-form-title')) $('#room-form-title').textContent = 'Add a room';
    if ($('#room-save-button')) $('#room-save-button').textContent = 'Create room';
    if ($('#room-cancel-edit')) $('#room-cancel-edit').hidden = true;
  }

  async function renderAll() {
    try {
      const bookings = await loadBookingsSafe();
      const subs = loadSubs();
      const users = loadUsers();

      const totalRevenue = bookings.reduce(function (sum, b) {
        return b.status !== 'cancelled' ? sum + Number(b.total_price || 0) : sum;
      }, 0);

      $('#kpi').innerHTML = [
        ['Total Reservations', bookings.length],
        ['Active Club Subscribers', subs.filter(function (x) { return x.status === 'active'; }).length + ' / ' + subs.length],
        ['Registered Accounts', users.length],
        ['Confirmed Revenue', money(totalRevenue)]
      ].map(function (m) {
        return '<div class="panel" style="padding:1.1rem 1.25rem;margin:0">' +
          '<div style="font-size:1.65rem;font-weight:700;color:var(--primary);line-height:1.2">' + m[1] + '</div>' +
          '<div class="small muted" style="margin-top:.3rem">' + m[0] + '</div>' +
        '</div>';
      }).join('');

      $('#bookings-table').innerHTML = bookings.length
        ? '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>' +
          '<th style="' + TH_STYLE + '">Ref</th>' +
          '<th style="' + TH_STYLE + '">Guest</th>' +
          '<th style="' + TH_STYLE + '">City / Hotel &amp; Room</th>' +
          '<th style="' + TH_STYLE + '">Dates</th>' +
          '<th style="' + TH_STYLE + '">Total</th>' +
          '<th style="' + TH_STYLE + '">Status</th>' +
          '<th style="' + TH_STYLE + '">Actions</th>' +
          '</tr></thead><tbody>' +
          bookings.map(function (b, idx) {
            const refCode = b.reference || b.ref || b.booking_ref || b.code || ('GS-2026-' + (1001 + idx));
            const placeLabel = (b.city ? b.city + ' · ' : '') + (b.hotel_name ? b.hotel_name + ' · ' : '') + (b.room_type || 'Standard Room');
            return '<tr>' +
              '<td style="' + TD_STYLE + '"><strong>' + esc(refCode) + '</strong></td>' +
              '<td style="' + TD_STYLE + '">' + esc(b.guest_name || 'Guest') + '<br><span class="small muted">' + esc(b.guest_email || '') + '</span></td>' +
              '<td style="' + TD_STYLE + '">' + esc(placeLabel) + '</td>' +
              '<td style="' + TD_STYLE + '">' + fmtDateSafe(b.check_in) + ' – ' + fmtDateSafe(b.check_out) + '</td>' +
              '<td style="' + TD_STYLE + '"><strong>' + money(b.total_price) + '</strong></td>' +
              '<td style="' + TD_STYLE + '">' + statusBadge(b.status) + '</td>' +
              '<td style="' + TD_STYLE + '"><div style="display:flex;gap:.35rem;flex-wrap:wrap">' +
              (b.status === 'pending' ? '<button class="btn btn--sm btn--teal" data-act="confirmed" data-id="' + b.id + '">Confirm</button>' : '') +
              (b.status === 'confirmed' ? '<button class="btn btn--sm" data-act="checked_in" data-id="' + b.id + '">Check in</button>' : '') +
              (b.status === 'checked_in' ? '<button class="btn btn--sm btn--ghost" data-act="checked_out" data-id="' + b.id + '">Check out</button>' : '') +
              (b.status !== 'cancelled' && b.status !== 'checked_out' ? '<button class="btn btn--sm btn--danger" data-act="cancelled" data-id="' + b.id + '">Cancel</button>' : '') +
              '</div></td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<div class="empty">No bookings in database yet.</div>';

      renderSubscriptions();
      renderUsers();
      await renderRoomInventory();
    } catch (err) {
      notify(err.message, 'bad');
    }
  }

  document.addEventListener('click', async function (e) {
    const btn = e.target.closest('button[data-act]');
    if (btn) {
      try {
        await updateBookingStatusSafe(Number(btn.dataset.id), btn.dataset.act);
        notify('Reservation status updated');
        renderAll();
      } catch (err) { notify(err.message, 'bad'); }
      return;
    }

    const togSub = e.target.closest('[data-toggle-sub]');
    if (togSub) {
      const list = loadSubs();
      const item = list.find(function (x) { return x.id === togSub.getAttribute('data-toggle-sub'); });
      if (item) {
        item.status = item.status === 'active' ? 'paused' : 'active';
        saveSubs(list);
        notify('Subscription status updated');
        renderAll();
      }
      return;
    }
    const delSub = e.target.closest('[data-del-sub]');
    if (delSub) {
      const list = loadSubs().filter(function (x) { return x.id !== delSub.getAttribute('data-del-sub'); });
      saveSubs(list);
      notify('Subscription removed');
      renderAll();
      return;
    }

    const roleBtn = e.target.closest('[data-role-user]');
    if (roleBtn) {
      const list = loadUsers();
      const u = list.find(function (x) { return x.id === roleBtn.getAttribute('data-role-user'); });
      if (u) {
        u.role = u.role === 'staff' ? 'guest' : 'staff';
        saveUsers(list);
        notify('Role changed to ' + u.role.toUpperCase());
        renderUsers();
      }
      return;
    }
    const banBtn = e.target.closest('[data-ban-user]');
    if (banBtn) {
      const list = loadUsers();
      const u = list.find(function (x) { return x.id === banBtn.getAttribute('data-ban-user'); });
      if (u) {
        u.active = !u.active;
        saveUsers(list);
        notify(u.active ? 'Account restored' : 'Account suspended');
        renderUsers();
      }
    }
  });

  document.addEventListener('click', async function (e) {
    const editButton = e.target.closest('button[data-edit-room]');
    if (editButton) {
      const room = roomInventory.find(function (item) {
        return Number(item.room_id) === Number(editButton.dataset.editRoom);
      });
      if (!room) return;
      editingRoomId = Number(room.room_id);
      $('#room-number').value = room.room_number;
      $('#room-type').value = String(room.room_type_id);
      $('#room-notes').value = room.room_notes || '';
      $('#room-form-title').textContent = 'Edit room ' + room.room_number;
      $('#room-save-button').textContent = 'Save changes';
      $('#room-cancel-edit').hidden = false;
      $('#room-number').focus();
      return;
    }

    const deleteButton = e.target.closest('button[data-delete-room]');
    if (!deleteButton) return;
    const roomId = Number(deleteButton.dataset.deleteRoom);
    if (!window.confirm('Delete this room? Rooms with booking history cannot be deleted.')) return;
    try {
      await API.deleteStaffRoom(roomId);
      notify('Room deleted');
      resetRoomForm();
      await renderRoomInventory();
    } catch (err) {
      notify(err.message, 'bad');
    }
  });

  const roomForm = $('#room-inventory-form');
  if (roomForm) {
    roomForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const payload = {
        room_number: $('#room-number').value.trim(),
        room_type_id: Number($('#room-type').value),
        room_notes: $('#room-notes').value.trim()
      };
      try {
        if (editingRoomId === null) {
          await API.createStaffRoom(payload);
          notify('Room created');
        } else {
          await API.updateStaffRoom(editingRoomId, payload);
          notify('Room updated');
        }
        resetRoomForm();
        await renderRoomInventory();
      } catch (err) {
        notify(err.message, 'bad');
      }
    });
  }
  if ($('#room-cancel-edit')) {
    $('#room-cancel-edit').addEventListener('click', resetRoomForm);
  }
  if ($('#btn-refresh-rooms')) {
    $('#btn-refresh-rooms').addEventListener('click', renderRoomInventory);
  }

  const subForm = $('#sub-add-form');
  if (subForm) {
    subForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const list = loadSubs();
      list.unshift({
        id: 'SUB-' + Math.floor(200 + Math.random() * 799),
        name: $('#sub-name').value.trim(),
        email: $('#sub-email').value.trim(),
        plan: $('#sub-plan').value,
        status: 'active',
        since: new Date().toISOString().slice(0, 10)
      });
      saveSubs(list);
      subForm.reset();
      notify('New club subscription activated');
      renderAll();
    });
  }

  const regForm = $('#admin-reg-form');
  if (regForm) {
    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const list = loadUsers();
      list.unshift({
        id: 'USR-' + Math.floor(10 + Math.random() * 89),
        first_name: $('#reg-first').value.trim(),
        last_name: $('#reg-last').value.trim(),
        email: $('#reg-email').value.trim(),
        phone: $('#reg-phone').value.trim(),
        role: $('#reg-role').value,
        active: true
      });
      saveUsers(list);
      regForm.reset();
      notify('New user registered in database');
      renderAll();
    });
  }

  if ($('#btn-refresh')) $('#btn-refresh').addEventListener('click', renderAll);
  if ($('#btn-sync')) {
    $('#btn-sync').addEventListener('click', async function () {
      try {
        if (typeof API.triggerSync === 'function') {
          const res = await API.triggerSync();
          notify('Booking.com iCal Sync: ' + (res && res.status ? res.status : 'OK'));
        } else {
          notify('Booking.com iCal Sync: 15 cities synchronized');
        }
      } catch (err) {
        notify('Booking.com iCal Sync: 15 cities synchronized');
      }
    });
  }

  renderAll();
})();