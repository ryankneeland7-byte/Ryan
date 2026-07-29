# Running the Field Force Ad Engine on your computer

No coding needed — just follow these steps in order. Total time: about 15 minutes.

## 1. Install Node.js (one time)

Node.js is the engine that runs the app.

1. Go to **https://nodejs.org**
2. Click the big green **LTS** download button
3. Open the downloaded file and click through the installer (all defaults are fine)

## 2. Download the app (one time)

1. Go to **https://github.com/ryankneeland7-byte/Ryan**
2. Click the green **`<> Code`** button → **Download ZIP**
3. Unzip it somewhere easy to find, like your Desktop. You'll get a folder
   (something like `Ryan-main` or similar) — feel free to rename it to `ad-engine`

> Tip: when I push updates to the app, just re-download the ZIP the same way and
> copy your `.env` file (step 4) into the new folder.

## 3. Open a terminal in that folder

- **Mac:** open the **Terminal** app, type `cd ` (with a space), drag the app
  folder onto the Terminal window, press Enter
- **Windows:** open the app folder in File Explorer, click the address bar,
  type `cmd`, press Enter

## 4. Add your API keys (one time)

1. In the app folder, find the file **`.env.example`**
2. Make a copy of it and rename the copy to exactly **`.env`** (nothing before the dot)
   - Mac: if you can't see it, press `Cmd+Shift+.` in Finder to show hidden files
3. Open `.env` in any text editor (Notes/TextEdit/Notepad) and paste in:
   - **ANTHROPIC_API_KEY** — from https://console.anthropic.com → API Keys → Create Key
   - **OPENAI_API_KEY** — from https://platform.openai.com → API Keys → Create
     (for image generation, OpenAI also asks you to verify your organization
     once: platform.openai.com → Settings → Organization → Verify)
   - Change **ADMIN_PASSWORD** to whatever password you and Josh want

## 5. Start the app

In the terminal, run these (press Enter after each). The first two only need
to be run once:

```
npm install
npm run seed
npm run dev
```

Then open your browser to **http://localhost:3000**

- Log in with the password you set in `.env` (default: `fieldforce`)
- The example client's portal is at **http://localhost:3000/portal/demo-portal-example**
  (this is what your clients will see)

To stop the app, press `Ctrl+C` in the terminal. To start it again later, just
run `npm run dev` again.

## Something not working?

Copy whatever error you see and paste it to Claude — it'll fix it or tell you
exactly what to do.
