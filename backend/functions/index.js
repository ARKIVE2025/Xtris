/* XTRIX Freed Developer V1 — ONE additive HTTPS function: xtrixFreed.
   Project modals-270fa (D.L.'s pick for XTRIX, same as Bruno's
   xtrixOperator, which this file does NOT define or touch).
   Deploy ONLY this function:  firebase deploy --only functions:xtrixFreed
   Never a bare `firebase deploy` from here — xtrixOperator's source is
   not in this folder and a full deploy could offer to delete it.

   All cloud data goes through here with a verified Google Auth ID
   token. The browser never talks to Firestore directly, `freed` is
   only ever written here, and no email is stored in any document.
   Collections (all xtrix-prefixed, the project may serve another app):
     xtrixUsers/{uid}        save, freed, freedName, submit counters
     xtrixUsers/{uid}.cloudSave  cross-device extended save (v421):
                             capabilities, button remaps, Chair
                             lessons, Board 3 lines, story freed
                             count, full Board 7 state, settings,
                             seen markers — own-uid access only
     xtrixPublicScores/{id}  public high-score list, guests included:
                             gamertag only on SHOW opt-in, else GUEST,
                             highest board completed + BOARD/LEVEL +
                             best score. No email/private data, and a
                             score never grants Freed/developer.
     xtrixSuggestions/{id}   reviewed pipeline; pending is visible to
                             Freed players (the code), never auto-applied
     Admin review is NOT a collection: approved verified Google accounts,
     configured as XTRIX_ADMIN_EMAIL at deploy time, comma-separated
     for more than one approved admin (never in the
     repo). The old xtrixAdmins doc / custom-claim path is retired.
     Admin stats: combined aggregate + individual player rows,
     admin-gated only (v333). */
"use strict";
const {onRequest}=require("firebase-functions/v2/https");
const admin=require("firebase-admin");
const L=require("./lib");
admin.initializeApp();
const db=admin.firestore();
const ORIGINS=["https://arkive2025.github.io","http://localhost:5000",
  "http://127.0.0.1:5000","http://localhost:8000","http://127.0.0.1:8000"];
const MAX_PER_DAY=6, COOLDOWN_MS=20000;

async function userRefAndData(uid){
  const ref=db.collection("xtrixUsers").doc(uid);
  const snap=await ref.get();
  return {ref,data:snap.exists?snap.data():null};
}
function publicProfile(data,isAdmin){
  const freed=L.effectiveFreed(data,isAdmin);
  return {freed,
    freedBoard:(data&&typeof data.freedBoard==="number")?data.freedBoard:1,
    freedName:freed?(data&&data.freedName)||null:null,
    save:data&&data.save?L.sanitizeSave(data.save):null,
    isAdmin:!!isAdmin};
}
exports.xtrixFreed=onRequest(
  {region:"us-central1",memory:"256MiB",timeoutSeconds:30,maxInstances:5},
  async (req,res)=>{
    const origin=req.get("origin")||"";
    if(ORIGINS.includes(origin)){
      res.set("Access-Control-Allow-Origin",origin);
      res.set("Vary","Origin");
      res.set("Access-Control-Allow-Headers","Authorization, Content-Type");
      res.set("Access-Control-Allow-Methods","POST, OPTIONS");
    }
    if(req.method==="OPTIONS")return res.status(204).send("");
    if(req.method!=="POST")return res.status(405).json({error:"post_only"});
    const earlyBody=(req.body&&typeof req.body==="object")?req.body:{};
    if(earlyBody.action==="requestEarlyAccess"){
      const email=String(earlyBody.email||"").trim().toLowerCase().slice(0,120);
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
        return res.status(400).json({error:"bad_email"});
      const id=email.replace(/[^a-z0-9]/g,"_");
      await db.collection("xtrixEarlyAccess").doc(id)
        .set({email,status:"pending",createdAt:Date.now()},{merge:true});
      return res.json({ok:true});
    }
    if(earlyBody.action==="submitElevatorFeedback"){
      /* Board 1 Level 4 elevator feedback (D.L. Dec 18): every player
         who reaches the Lobby ride may write, guest included. Same
         validation as Freed suggestions, queued PENDING in the same
         collection for human admin review. No email/identity stored. */
      const v=L.validateSuggestion(earlyBody);
      if(v.error)return res.status(400).json({error:v.error});
      if(!v.value.context||v.value.context.floorId!==3)
        return res.status(400).json({error:"bad_context"});
      const nowG=Date.now();
      const sRef=await db.collection("xtrixSuggestions").add({
        ...v.value,freedName:"RUNNER",source:"elevator-l4",
        status:"pending",createdAt:nowG,updatedAt:nowG});
      return res.json({suggestion:{id:sRef.id,...v.value,freedName:"RUNNER",
        status:"pending",mine:true},
        note:"Queued for review. Nothing changes in the game until a human approves and ships it."});
    }
    /* Public high scores (v305): guests included, no sign-in
       needed to submit or read. Signed-in submits carry the
       token and land on the account entry; the guest entry on
       the same device merges in and is removed, so one player
       never holds two rows. Best-per-board + furthest progress
       win, per-player cooldown/daily cap, scores sanitized and
       capped in lib. Nothing here grants Freed/developer. */
    if(earlyBody.action==="listPublicScores"||earlyBody.action==="submitPublicScore"){try{
      let uid=null;
      const am=/^Bearer (.+)$/.exec(req.get("authorization")||"");
      if(am){
        try{uid=(await admin.auth().verifyIdToken(am[1])).uid;}
        catch(e){return res.status(401).json({error:"bad_token"});}
      }
      const guestId=L.validPlayerId(earlyBody.playerId)?earlyBody.playerId:null;
      const myId=uid||guestId;
      if(earlyBody.action==="listPublicScores"){
        const snap=await db.collection("xtrixPublicScores")
          .orderBy("topScore","desc").limit(100).get();
        const rows=L.sortPublicEntries(snap.docs.map(d=>({id:d.id,...d.data()})))
          .slice(0,50).map(e=>L.publicEntryView(e,!!myId&&e.id===myId));
        return res.json({scores:rows});
      }
      if(!myId)return res.status(400).json({error:"bad_player"});
      const v=L.sanitizePublicScore(earlyBody);
      if(v.error)return res.status(400).json({error:v.error});
      const nowP=Date.now(),dayP=new Date(nowP).toISOString().slice(0,10);
      const refP=db.collection("xtrixPublicScores").doc(myId);
      const guestRef=(uid&&guestId&&guestId!==uid)
        ?db.collection("xtrixPublicScores").doc(guestId):null;
      const entry=await db.runTransaction(async tx=>{
        const snap=await tx.get(refP),cur=snap.exists?snap.data():null;
        let base=cur;
        if(guestRef){
          const g=await tx.get(guestRef);
          if(g.exists)base=L.mergePublicEntry(g.data(),base||v.value,nowP);
        }
        const merged=L.mergePublicEntry(base,v.value,nowP);
        const unchanged=cur&&JSON.stringify(L.publicEntryView(cur))===
          JSON.stringify(L.publicEntryView(merged));
        if(unchanged){if(guestRef)tx.delete(guestRef);return merged;}
        if(cur&&cur.lastSubmitAt&&nowP-cur.lastSubmitAt<5000)
          throw Object.assign(new Error("too_fast"),{code:429});
        const count=cur&&cur.submitDay===dayP?(cur.submitCount||0):0;
        if(count>=60)throw Object.assign(new Error("daily_limit"),{code:429});
        tx.set(refP,{...merged,lastSubmitAt:nowP,submitDay:dayP,submitCount:count+1});
        if(guestRef)tx.delete(guestRef);
        return merged;
      }).catch(e=>{throw e;});
      return res.json({ok:true,entry:L.publicEntryView(entry,true)});
    }catch(e){
      if(e&&e.code)return res.status(e.code).json({error:e.message});
      console.error("xtrixPublicScores",e&&e.message);
      return res.status(500).json({error:"server_error"});
    }}
    /* Shipped Modal builds (v416): PUBLIC read — the channel that
       makes an Admin SHIP decision live in the game. No sign-in:
       the list is public-safe by construction (lib.shippedModalList
       returns creator name + re-validated package data only; never
       uid, freedName or email; never pending/approved/rejected).
       Packages are re-validated on every read; one that fails is
       skipped here and flagged for Admin, never served. */
    if(earlyBody.action==="listShippedModalBuilds"){try{
      const snap=await db.collection("xtrixModalSubmissions")
        .where("status","==","shipped")
        .orderBy("updatedAt","desc").limit(100).get();
      const out=L.shippedModalList(snap.docs.map(d=>({id:d.id,...d.data()})));
      return res.json({builds:out.items,invalidCount:out.invalid.length});
    }catch(e){
      console.error("listShippedModalBuilds",e&&e.message);
      return res.status(500).json({error:"server_error"});
    }}
    const m=/^Bearer (.+)$/.exec(req.get("authorization")||"");
    if(!m)return res.status(401).json({error:"sign_in_required"});
    let token;
    try{token=await admin.auth().verifyIdToken(m[1]);}
    catch(e){return res.status(401).json({error:"bad_token"});}
    const uid=token.uid, body=(req.body&&typeof req.body==="object")?req.body:{};
    try{
      /* Admin = D.L. only: the verified Google email configured in
         XTRIX_ADMIN_EMAIL at deploy time (never in the repo). The old
         xtrixAdmins doc / custom claim path is retired. */
      const isAdmin=L.isAdminToken(token,process.env.XTRIX_ADMIN_EMAIL);
      const {ref,data}=await userRefAndData(uid);
      const now=Date.now();

      if(body.action==="checkEarlyAccess"){
        /* Approved players bypass the splash code: verified token
           email vs approved request, boolean only, no code sent. */
        if(isAdmin)return res.json({approved:true});
        const doc=await db.collection("xtrixEarlyAccess")
          .doc(L.earlyAccessId(token.email)).get();
        return res.json({approved:L.isApprovedAccess(token,
          doc.exists?doc.data():null)});
      }
      if(body.action==="profile"){
        /* Server lastSeen touch: powers the aggregate recent-active
           count. No email, no location, nothing else recorded. */
        await ref.set({lastSeen:now,createdAt:(data&&data.createdAt)||now},{merge:true});
        return res.json(publicProfile(data,isAdmin));
      }
      if(body.action==="adminStats"){
        if(!isAdmin)return res.status(403).json({error:"not_admin"});
        /* Combined report (v333): aggregate totals PLUS individual
           player rows, this admin-gated action only. Beta scale. */
        const snap=await db.collection("xtrixUsers")
          .select("freed","freedName","freedAt","createdAt","lastSeen","updatedAt","save","board7").get();
        /* Pending breakdown: type fields only, never titles/names/
           emails. Early access: status only, email not selected. */
        const sugg=await db.collection("xtrixSuggestions")
          .select("status","category","source","createdAt").get();
        const early=await db.collection("xtrixEarlyAccess")
          .select("status").get();
        /* Public list totals (guests included): count fields only,
           gamertags counted, never returned. */
        const pub=await db.collection("xtrixPublicScores")
          .select("name","updatedAt","completed","topScore").get();
        const breakdown=L.pendingBreakdown(
          sugg.docs.map(d=>d.data()),early.docs.map(d=>d.data()));
        /* Identity for admin rows: Google email/display name by uid,
           looked up server-side, never stored in the user doc.
           Best effort — a failed lookup still returns the rows. */
        const docs=snap.docs.map(d=>({id:d.id,...d.data()}));
        try{
          for(let i=0;i<docs.length;i+=100){
            const got=await admin.auth().getUsers(
              docs.slice(i,i+100).map(d=>({uid:d.id})));
            const byUid={};
            for(const rec of got.users)byUid[rec.uid]=rec;
            for(const d of docs.slice(i,i+100)){
              const rec=byUid[d.id];
              if(rec){d.email=rec.email||null;d.displayName=rec.displayName||null;}
            }
          }
        }catch(e){console.error("adminPlayers auth lookup",e&&e.message);}
        const players=L.adminPlayers(docs);
        return res.json({...L.adminStats(docs,now),
          players:players.slice(0,500),playersTotal:players.length,
          pendingSuggestions:breakdown.pending,pending:breakdown,
          publicScores:L.publicStats(pub.docs.map(d=>d.data()),now),board7:L.board7Stats(docs)});
      }
      if(body.action==="syncSave"){
        /* Sign-in score capture: union-merge local score/progress
           into the account. Freed is granted here only when the
           merged save has ALL levels (Boards 1-5) complete; a
           Board-1-only freed flag from the old rule is repaired
           to false (freedName kept for legitimate completion).
           Admin keeps access and is never demoted. */
        const merged=L.mergeSave(data&&data.save,body.save);
        const allDone=L.allBoardsDone(merged);
        const freed=!!(isAdmin&&data&&data.freed)||allDone;
        const patch={save:merged,updatedAt:now,lastSeen:now,
          createdAt:(data&&data.createdAt)||now};
        if(allDone&&!(data&&data.freed)){
          patch.freed=true;patch.freedBoard=1;patch.freedAt=now;
        }else if(!allDone&&data&&data.freed&&!isAdmin){
          patch.freed=false;
        }
        await ref.set(patch,{merge:true});
        return res.json({save:merged,freed,
          freedBoard:(data&&typeof data.freedBoard==="number")?data.freedBoard:1,
          freedName:freed?(data&&data.freedName)||null:null,isAdmin});
      }
      if(body.action==="claimFreed"){
        if(L.effectiveFreed(data,isAdmin))return res.json(publicProfile(data,isAdmin));
        const merged=L.mergeSave(data&&data.save,body.save);
        const bad=L.validateFreedClaim(merged);
        if(bad)return res.status(400).json({error:bad});
        await ref.set({save:merged,freed:true,freedBoard:1,freedAt:now,updatedAt:now,
          createdAt:(data&&data.createdAt)||now},{merge:true});
        const fresh=(await ref.get()).data();
        return res.json(publicProfile(fresh,isAdmin));
      }
      if(body.action==="setFreedName"){
        if(!L.effectiveFreed(data,isAdmin))return res.status(403).json({error:"not_freed"});
        const name=L.sanitizeFreedName(body.freedName);
        if(!name)return res.status(400).json({error:"bad_name"});
        await ref.set({freedName:name,updatedAt:now},{merge:true});
        return res.json({freed:true,freedBoard:(data&&typeof data.freedBoard==="number")?data.freedBoard:1,freedName:name,isAdmin});
      }
      if(body.action==="submitSuggestion"){
        /* Signed-in players may also write from the Level 4 elevator
           feedback ride before becoming Freed (D.L. Dec 18); the
           per-user cooldown/daily cap below still applies. */
        const feedbackRide=!!(body.context&&body.context.feedbackElevator);
        if(!L.effectiveFreed(data,isAdmin)&&!feedbackRide)
          return res.status(403).json({error:"not_freed"});
        const v=L.validateSuggestion(body);
        if(v.error)return res.status(400).json({error:v.error});
        const day=new Date(now).toISOString().slice(0,10);
        const doc=await db.runTransaction(async tx=>{
          const snap=await tx.get(ref), u=snap.data()||{};
          if(!L.effectiveFreed(u,isAdmin)&&!feedbackRide)
            throw Object.assign(new Error("not_freed"),{code:403});
          if(u.lastSubmitAt&&now-u.lastSubmitAt<COOLDOWN_MS)
            throw Object.assign(new Error("too_fast"),{code:429});
          const count=u.submitDay===day?(u.submitCount||0):0;
          if(count>=MAX_PER_DAY)
            throw Object.assign(new Error("daily_limit"),{code:429});
          const sRef=db.collection("xtrixSuggestions").doc();
          const entry={...v.value,uid,
            freedName:(L.effectiveFreed(u,isAdmin)&&u.freedName)||(feedbackRide?"RUNNER":"FREED"),
            ...(feedbackRide?{source:"elevator-l4"}:{}),
            status:"pending",createdAt:now,updatedAt:now};
          tx.set(sRef,entry);
          tx.set(ref,{lastSubmitAt:now,submitDay:day,submitCount:count+1,
            updatedAt:now},{merge:true});
          return {id:sRef.id,...entry};
        });
        const {uid:_drop,...safe}=doc;
        return res.json({suggestion:{...safe,mine:true},
          note:"Queued for review. Nothing changes in the game until a human approves and ships it."});
      }
      if(body.action==="listSuggestions"){
        if(!L.effectiveFreed(data,isAdmin)&&!isAdmin)
          return res.status(403).json({error:"not_freed"});
        const snap=await db.collection("xtrixSuggestions")
          .orderBy("createdAt","desc").limit(50).get();
        const items=snap.docs.map(d=>{
          const s=d.data();
          return {id:d.id,category:s.category,title:s.title,details:s.details,
            context:s.context||{},status:s.status,freedName:s.freedName||"FREED",
            createdAt:s.createdAt,mine:s.uid===uid};
        });
        return res.json({suggestions:items});
      }
      if(body.action==="reviewSuggestion"){
        if(!isAdmin)return res.status(403).json({error:"not_admin"});
        if(!L.STATUSES.includes(body.status)||typeof body.id!=="string")
          return res.status(400).json({error:"bad_review"});
        const sRef=db.collection("xtrixSuggestions").doc(body.id.slice(0,64));
        if(!(await sRef.get()).exists)return res.status(404).json({error:"not_found"});
        await sRef.set({status:body.status,updatedAt:now,reviewedAt:now},{merge:true});
        return res.json({id:sRef.id,status:body.status});
      }
      if(body.action==="listEarlyAccess"){
        if(!isAdmin)return res.status(403).json({error:"not_admin"});
        const snap=await db.collection("xtrixEarlyAccess")
          .orderBy("createdAt","desc").limit(200).get();
        return res.json({requests:snap.docs.map(d=>({id:d.id,...d.data()}))});
      }
      if(body.action==="reviewEarlyAccess"){
        if(!isAdmin)return res.status(403).json({error:"not_admin"});
        if(!["pending","approved","rejected"].includes(body.status))
          return res.status(400).json({error:"bad_review"});
        await db.collection("xtrixEarlyAccess").doc(String(body.id).slice(0,140))
          .set({status:body.status,updatedAt:now,reviewedAt:now},{merge:true});
        return res.json({ok:true});
      }

      if(body.action==="submitModalPackage"){
        /* Modal new-board submission (v339): Freed only, server
           re-validates, queued PENDING for Admin preview/review. */
        if(!L.effectiveFreed(data,isAdmin))
          return res.status(403).json({error:"not_freed"});
        const v=L.validateModalPackage(body.package);
        if(v.error)return res.status(400).json({error:v.error});
        const day=new Date(now).toISOString().slice(0,10);
        const doc=await db.runTransaction(async tx=>{
          const snap=await tx.get(ref),u=snap.data()||{};
          if(!L.effectiveFreed(u,isAdmin))
            throw Object.assign(new Error("not_freed"),{code:403});
          if(u.modalLastSubmitAt&&now-u.modalLastSubmitAt<COOLDOWN_MS)
            throw Object.assign(new Error("too_fast"),{code:429});
          const count=u.modalSubmitDay===day?(u.modalSubmitCount||0):0;
          if(count>=MAX_PER_DAY)
            throw Object.assign(new Error("daily_limit"),{code:429});
          const mRef=db.collection("xtrixModalSubmissions").doc();
          const entry={package:v.value,uid,
            freedName:u.freedName||(isAdmin?"ADMIN":"FREED"),
            status:"pending",reviewNote:null,createdAt:now,updatedAt:now};
          tx.set(mRef,entry);
          tx.set(ref,{modalLastSubmitAt:now,modalSubmitDay:day,
            modalSubmitCount:count+1,updatedAt:now},{merge:true});
          return {id:mRef.id,...entry};});
        return res.json({submission:L.modalSubmissionView(doc,true),
          note:"Queued PENDING for Admin review. Nothing ships by itself."});}
      if(body.action==="listModalSubmissions"){
        if(!isAdmin&&!L.effectiveFreed(data,isAdmin))
          return res.status(403).json({error:"not_freed"});
        const snap=await db.collection("xtrixModalSubmissions")
          .orderBy("createdAt","desc").limit(100).get();
        const items=snap.docs.map(d=>({id:d.id,...d.data()}))
          .filter(d=>isAdmin||d.uid===uid)
          .map(d=>{
            const view=L.modalSubmissionView(d,d.uid===uid);
            /* v416: Admin only — a shipped package that fails
               validation on read is flagged, never silently live. */
            if(isAdmin&&L.modalShippedInvalid(d))view.shippedInvalid=true;
            return view;});
        return res.json({submissions:items});}
      if(body.action==="reviewModalSubmission"){
        if(!isAdmin)return res.status(403).json({error:"not_admin"});
        if(!L.MODAL_STATUSES.includes(body.status)||typeof body.id!=="string")
          return res.status(400).json({error:"bad_review"});
        const mRef=db.collection("xtrixModalSubmissions").doc(body.id.slice(0,64));
        if(!(await mRef.get()).exists)return res.status(404).json({error:"not_found"});
        const note=typeof body.note==="string"
          ?body.note.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,500):null;
        await mRef.set({status:body.status,reviewNote:note,
          updatedAt:now,reviewedAt:now},{merge:true});
        return res.json({id:mRef.id,status:body.status,reviewNote:note});}
      if(body.action==="getCloudSave"){
        /* Cross-device cloud save (v421): the caller's OWN extended
           save only — the doc is keyed by the verified token uid,
           and no uid is ever taken from the payload. Null when the
           account has never synced one. */
        return res.json({cloudSave:(data&&data.cloudSave)
          ?L.sanitizeCloudSave(data.cloudSave):null,serverAt:now});}
      if(body.action==="syncCloudSave"){
        /* The client sends its device-local sections; the server
           sanitizes, union/recency-merges with the stored copy
           (lib.mergeCloudSave — same rules as the client) and
           returns the merged save, so two devices converge and
           neither side's newer progress is silently overwritten. */
        const incoming=L.sanitizeCloudSave(body.cloudSave);
        if(JSON.stringify(incoming).length>L.CLOUD_MAX_JSON)
          return res.status(400).json({error:"cloud_save_too_large"});
        const merged=L.mergeCloudSave(data&&data.cloudSave,incoming);
        await ref.set({cloudSave:merged,cloudSaveAt:now,updatedAt:now,
          lastSeen:now,createdAt:(data&&data.createdAt)||now},{merge:true});
        return res.json({cloudSave:merged,serverAt:now});}
      if(body.action==="syncBoard7"){
        /* Board 7 TEST sync (v368): signed-in developer-space test
           state only. Server timestamp + bounds in lib; never
           grants Freed/developer, win555 is a test flag only. */
        const v=L.sanitizeBoard7(data&&data.board7,body.board7,now);
        if(v.error)return res.status(400).json({error:v.error});
        await ref.set({board7:v.value,updatedAt:now,lastSeen:now,
          createdAt:(data&&data.createdAt)||now},{merge:true});
        return res.json({ok:true,board7:v.value,serverAt:now});}
      return res.status(400).json({error:"unknown_action"});
    }catch(e){
      if(e&&e.code)return res.status(e.code).json({error:e.message});
      console.error("xtrixFreed",e&&e.message);
      return res.status(500).json({error:"server_error"});
    }
  });
