# 6. Check and report

**Does it work** and **is it the right thing** are different questions. Passing the first one hundreds of times tells you nothing about the second. Don't mix them when you report.

Does it work:
- With `startTestDaemon`, run every step of the onboarding, and the usage limit and stopping as well.
- Put messy real text into the real AI. A scripted agent is only as wrong as its script.
- Type into the input fields one character at a time. A test that sets the value all at once can't see the failures people run into.
- Open what people receive (below) on the operating system it will really be used on. If you couldn't, write "not tried".

What people receive:
- Go as far as making **something that starts without developer tools**, in whatever way suits the form. For the desktop, that is a Windows installer (`npm run installer`). For the command line and the browser, which need Node anyway, it is one command and a README. Opening the development folder and showing it is not delivering it.
- Install it, open it, connect, see the first result, then uninstall it and check whether the data is still there. Do this with the file you hand over, and write it in `product.md` afterwards. If you make the file again, what you wrote about the old one no longer counts.
- This skill doesn't cover signing and automatic updates yet. Tell the user that Windows may show a warning the first time it is opened, and that a new version means downloading the installer again.
- If it is for other people, go through the terms in `steps/8-ship.md` before you give it to them.

Is it the right thing:
- Have the user do one full loop with real data. Listen for where they got stuck and whether they would use it again. If they haven't done it yet, this slot is empty. Don't fill it with how many tests passed.

## The report

Answer what the user asked first. Then, ahead of everything else, write **what I decided on my own**. After that, write what is done and what hasn't been tried. The AI's job never belongs in that list: the user decides it before you build. The app form does, if you recommended it and they didn't object.
