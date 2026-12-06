[33mcommit e8ae8b3cfd62078cd864822a838bf200557d53d8[m[33m ([m[1;36mHEAD[m[33m -> [m[1;32mmain[m[33m)[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Dec 6 15:23:49 2026 +0000

    Fix AI chatbot model, RAG threshold, SSE streaming, and Markdown rendering

[33mcommit b4e3252e0ac6560c5e5940d6d2fcbfa470dbec33[m[33m ([m[1;31morigin/main[m[33m, [m[1;31morigin/HEAD[m[33m)[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Jul 26 22:17:07 2026 +0100

    Restore all 4 granular team roles in settings dropdown with automatic fallback

[33mcommit 1e76c2f747783a1cc58da6b440e636c206db0371[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Jul 26 22:09:20 2026 +0100

    Fix role change: use real DB values in select and require service role key in API

[33mcommit ae58ceab4e18d9ee88bef7972b15907c0992cd1f[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Jul 26 22:02:51 2026 +0100

    Fix schema error by removing non-existent updated_at column from profiles update

[33mcommit 0a20e1a9e612c7fe98f9bfd4281979216af83141[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Jul 26 21:58:16 2026 +0100

    Create update-role API route and filter out customers from team list

[33mcommit ca2cfb27ae777180eb2a3c4031ca50724022c4f8[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Jul 26 21:37:41 2026 +0100

    Allow managing and changing roles for all invited members in settings

[33mcommit da99cca39713b05ad7f75e6f9dfa12dfdf534b12[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Sun Jul 26 21:19:22 2026 +0100

    Fix member invitation role mapping to prevent dashboard redirect

[33mcommit e8ab28fab6b77d541c28a0e00bcbf9dc2d86eeb4[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna@gmail.com>
Date:   Sun Jul 26 20:01:02 2026 +0100

    Fix Suspense boundary for useSearchParams in KB and Tickets pages

[33mcommit 921e48a21a681d2c899bf23896cc9cc59ca69fc0[m
Author: MohamedKhalilIBOUCHNA <mohamedkhalilibouchna@gmail.com>
Date:   Sun Jul 26 19:51:30 2026 +0100

    Update project for Vercel deployment

[33mcommit 1b1d3f23579afe2e018a37d9d3381f578767863b[m
Merge: 42eceee bd7611f
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Fri Jul 24 19:58:02 2026 +0100

    Merge branch 'main' of https://github.com/microintegraledev/helppage
    Merge branch 'main' of https://github.com/microintegraledev/helppage

[33mcommit 42eceeee6a7930bc46109e2b5ee4d2edd5bf30ca[m
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Fri Jul 24 19:57:21 2026 +0100

    Add features: reporting system, favorites, collaborative timer

[33mcommit bd7611f73e82af9f4190e847f994d6c196f4490d[m
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Fri Jul 24 11:03:31 2026 +0100

    Update support module

[33mcommit e93d88f66e3766927fe21b1d8b216d12d048d7ea[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 18:28:26 2026 +0100

    Fix API endpoint path and iframe embedding layout for standalone chat widget

[33mcommit fb17ebe14910c7603f4b6d627011ca4175ad93ee[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 17:31:43 2026 +0100

    Add real working widget.js script and embed-chat route for external site integration

[33mcommit 19196204364a6495cd9235a1fac6ae48a46afb96[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 17:26:20 2026 +0100

    Add Widget Integration section to Settings panel with dynamic script generator and copy code feature

[33mcommit 3bc8982c1b79aa6906702fc3e472abb9c37f6d46[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 13:37:45 2026 +0100

    Add WhatsApp-style Quote Reply feature to customer and agent discussion threads

[33mcommit 2c7cf3a61ba1f65580f40a1059eb57696e1172b7[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 13:33:47 2026 +0100

    Enhance live discussion space between customer and agent with WhatsApp Web UI design

[33mcommit 2403804fd6a080657c5c60781b286328d53101e6[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 13:08:07 2026 +0100

    Restore exact original chatbot log code on dedicated page /dashboard/chatbot with 3s polling

[33mcommit 88e701e4e6af697b26647b47d00b6df8bfd66790[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Thu Jul 23 13:04:26 2026 +0100

    Move chatbot logs and escalations to dedicated admin page /dashboard/chatbot

[33mcommit 60734fbbe371a3f2150c953a06b0e6eaf1323b27[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 17:21:22 2026 +0100

    Use logo-white.svg instead of icon.png across the application

[33mcommit 16da68ffd0a6b12dfc5a38d5d628cffd97df9c13[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 17:16:23 2026 +0100

    Replace HelpCircle logo with official icon.png across header layouts and favicon

[33mcommit b6d8337e080ded5610692bab44c21e4e1ca25d03[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:55:32 2026 +0100

    Fix ReferenceError: remove unused setIsSeen in handleSendReply

[33mcommit ebbe20f6f6ae01dfb931ecc9983d59f7ee728b3d[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:50:31 2026 +0100

    Implement database-backed read receipts (ticket_read_receipts) for realtime seen status

[33mcommit e174667a990d511f2fb23324bbaf4a914e54aaab[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:42:33 2026 +0100

    Fix seen checkmarks: compute from message order + add debug logs for broadcast

[33mcommit 7f2cc59b3b4df9d437b766356f59c8b13510d870[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:37:18 2026 +0100

    Fix realtime: use polling+broadcast hybrid for instant messages and typing/seen indicators

[33mcommit 96a8d86845b6cfdf5162084adc84709a3e5b3692[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:28:29 2026 +0100

    Add Realtime message sync, typing indicators, and WhatsApp style checkmarks

[33mcommit 86211f8d67513b234fa65c738fc8481270471eaa[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:23:30 2026 +0100

    Fetch tickets and replies dynamically from Supabase

[33mcommit f9e07f46f1137467d95e57e0c252fc5533de9ef9[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:14:35 2026 +0100

    Implement chatbot ticket escalation linking

[33mcommit 3208cbc1456e1300ae45165f8ce33882b3d53446[m
Merge: 44a4fe1 a7f6f3a
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Wed Jul 22 00:04:56 2026 +0100

    Merge remote branch 'origin/main' and resolve conflicts by keeping local admin panel and login features

[33mcommit a7f6f3a42d802cf92c17d6016d7e7f4cb059478d[m
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Tue Jul 21 21:13:31 2026 +0100

    Add translation features and update all support pages

[33mcommit 15fdfa84777044edca881ec211f7c447989789f9[m
Merge: d9ba04b 0e04d86
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Tue Jul 21 21:10:36 2026 +0100

    Add translation features and update all support pages

[33mcommit 44a4fe1e1c6192174fade5f69da4b0b454972ed8[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Tue Jul 21 12:06:48 2026 +0100

    Fix chatbot history persistence, model version, and separate stats chat sections

[33mcommit 5474694fd081f757e59f2c1d22972936f8d49fb9[m
Merge: 529b468 afedafa
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Tue Jul 21 09:52:49 2026 +0100

    Merge remote-tracking branch 'origin/main' and resolve conflicts

[33mcommit 529b468a735121b6e0672015fffca86eb5c19242[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Tue Jul 21 09:51:50 2026 +0100

    Sauvegarde des modifications locales avant de synchroniser

[33mcommit afedafa4f81a44fa66204b028ce83e4c4159480f[m
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Mon Jul 20 21:53:30 2026 +0100

    Fix Gemini embedding model

[33mcommit d8726afdac572f0029d72871b6bd8fa9b68d36f8[m
Author: microintegraledev <youssef.rkaissi@gmail.com>
Date:   Mon Jul 20 13:04:14 2026 +0100

    Fix TypeScript build errors for production deployment

[33mcommit 0e04d868accdb5874047ffeb2168e2a39ff926b7[m
Merge: 476d5ba 71c2a7c
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Sat Jul 18 20:47:49 2026 +0100

    Merge branch 'main' of https://github.com/microintegraledev/helppage
    # Please enter a commit message to explain why this merge is necessary,
    # especially if it merges an updated upstream into a topic branch.
    #
    # Lines starting with '#' will be ignored, and an empty message aborts
    # the commit.

[33mcommit 476d5ba0375505985bb2ca47e3516ef436a3e91d[m
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Sat Jul 18 20:41:34 2026 +0100

    Add chat message persistence to AI chat

[33mcommit 71c2a7ca03371fd937f3a70ee94e99fd1013e607[m
Author: FOUAD.IBOUCHNA <fouad.ibouchna@taalim.ma>
Date:   Sat Jul 18 13:29:30 2026 +0100

    feat: enforce RBAC role checking in KB and FAQ UI screens

[33mcommit 2471f9206c11b8a39266783ba542cd90fb7f7621[m
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Fri Jul 17 19:39:39 2026 +0100

    Fix chat endpoint and support updates

[33mcommit f1809552c0ad0b162b827ffcfb16c108c9b8b67f[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Fri Jul 17 17:46:16 2026 +0100

    Restore missing API routes for tickets and messages

[33mcommit 421ce11f98c7bc36daf8b05214f4e20ed75bfcf2[m
Merge: 652369e e4da775
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Fri Jul 17 17:30:14 2026 +0100

    Merge remote-tracking branch 'origin/main'
    
    # Conflicts:
    #       app/(public)/layout.tsx
    #       app/login/page.tsx

[33mcommit 652369efac7707f83e21664589dfaeb14866705d[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Fri Jul 17 17:23:06 2026 +0100

    Ticketing & Auth

[33mcommit d9ba04ba4ee057b5c531e97bf498e65371d74996[m
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Fri Jul 17 15:02:06 2026 +0100

    dynamic popular articles with Supabase

[33mcommit e4da775cedc5cfe6959143bacb8320b8e3c14785[m
Author: Mohamed Khalil IBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Fri Jul 17 15:00:27 2026 +0100

    feat: implement interactive assignee selectors and inline card dropdowns

[33mcommit 84755162ea837fcc5f66752caadf9d4c9b0a5cee[m
Merge: 89f639c 7ced15f
Author: Mohamed Khalil IBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Fri Jul 17 13:14:56 2026 +0100

    Merge branch 'main' of https://github.com/microintegraledev/helppage

[33mcommit 89f639cac1dedad3f693d8493a206f1b8e79ca14[m
Author: Mohamed Khalil IBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Fri Jul 17 13:14:47 2026 +0100

    feat: complete step 4, 5, 6, settings, and WYSIWYG editor

[33mcommit 7ced15fe34870a83c2bb496bcf72f4879b97bf31[m
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Fri Jul 17 12:19:38 2026 +0100

    Implement AI chat widget improvements

[33mcommit 5d6ed91083ec4e75112acaf858953f138463c162[m
Author: simpro0 <ossamabentahir@gmail.com>
Date:   Fri Jul 17 12:18:24 2026 +0100

    Implement AI chat widget improvements

[33mcommit 934e4fa76c7e513d0a85355d756ae65c3d9b4825[m
Merge: 28507d1 0344d73
Author: Mohamed Khalil IBOUCHNA <mohamedkhalilibouchna99@gmail.com>
Date:   Fri Jul 17 02:36:32 2026 +0100

    Merge Fatima's authentication work with Jihade's KB/FAQ structures

[33mcommit 28507d1893c5fb79a456f756859b9ae3b8ef38bd[m[33m ([m[1;31morigin/master[m[33m)[m
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Thu Jul 16 01:13:16 2026 +0100

    feat: RLS security enabled on KB/FAQ tables with public read and authenticated management policies

[33mcommit 718df5c96a0e9af6030f512f35c8a34a3a8805c3[m
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Wed Jul 15 20:49:21 2026 +0100

    fix: search bar now filters articles correctly on KB page

[33mcommit 37cb1194bf0b5b2c2326db480088dab6628727d9[m
Author: JihadeEssalhi <essalhijihade@gmail.com>
Date:   Wed Jul 15 20:15:00 2026 +0100

    feat: Knowledge Base & FAQ module with Supabase integration

[33mcommit 0344d73dd9121807112042b460613df147b3119a[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Wed Jul 15 15:05:17 2026 +0100

    fix: auto-prepend https to Supabase URL to prevent URL constructor crashes if missing from env variables

[33mcommit c35313cce152c088de33ed3120a76b38b4de148c[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Wed Jul 15 14:56:43 2026 +0100

    fix: prevent login page crash by providing fallback for client-side Supabase environment variables

[33mcommit 1870eb58c7d7ff5835c529ae21edb9d6075bbcd1[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Wed Jul 15 14:50:55 2026 +0100

    fix: prevent layout crash if Supabase credentials are not configured locally

[33mcommit 7b5681b2b54d9c4a9c74b263b244a006d431c50b[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Wed Jul 15 14:45:51 2026 +0100

    feat: make support portal landing page public with dynamic Sign In / Sign Out options

[33mcommit a03cfd083a1d31af348eaa208bcc84f1cfc1ff29[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Wed Jul 15 14:42:21 2026 +0100

    feat: force login before entering the website

[33mcommit 2f48ac07e8d60447a28a437ac96994121392a976[m
Author: QASMI Fatima-Ezzahra <fatimaezzahraqasmi9@gmail.com>
Date:   Wed Jul 15 14:37:37 2026 +0100

    feat: connect login and signup page to Supabase Auth

[33mcommit 8ec28b2007e0a00e75f9d55e0a072a78d764835b[m
Author: rkusf <youssef.rkaissi@gmail.com>
Date:   Tue Jul 14 16:00:10 2026 +0100

    Initial commit: Support Portal with UI and API endpoints
