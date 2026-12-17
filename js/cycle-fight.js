/* XTRIX fight cycles v133 (lazy DEV): one consistent enforcer set.
   v130 alpha guard blocked the opaque enforcer walk/idle/down
   cycle frames, but the clean v129 punch/kick/block/hurt cycle
   frames still installed - so a guard changed appearance when
   hit (D.L. phone Dec 17, Cliff notes). Interim fix per Cliff:
   hold BOTH enforcers to their original clean fight-art set for
   every state (idle/walk/punch1/kick/hurt/down/getup/held;
   block/windup/recover fall back to those same poses with the
   procedural coil/lunge). No cycle frame installs here until
   true-alpha sheets of the SAME guard design exist for every
   state. Contact sheet: enforcer-contact-sheet-v133.png.
   Runner/Agent/NPC audit: guarded cycle sets already do not
   install (cycle-sprites SAFE_NPC only, one sheet per NPC);
   no other state swaps art sets. Visual only. */
"use strict";
(function(root){root.XtrixFightCycles={consistentEnforcers:true};})
(typeof window!=="undefined"?window:globalThis);
