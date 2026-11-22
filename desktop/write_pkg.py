import json

data = {
  "name": "HIGDSS",
  "version": "1.0.0",
  "description": "Hydrological Intelligence and Groundwater Decision Support System",
  "main": "main.js",
  "author": "National Institute of Hydrology (NIH)",
  "scripts": {
    "start": "electron .",
    "build:win": "electron-builder --win --x64"
  },
  "dependencies": {
    "serve-handler": "^6.1.6"
  },
  "devDependencies": {
    "electron": "^34.2.0",
    "electron-builder": "^25.1.8"
  },
  "build": {
    "appId": "in.gov.nih.higdss",
    "productName": "HIGDSS",
    "copyright": "Copyright (C) 2026 National Institute of Hydrology (NIH)",
    "directories": {
      "output": "dist",
      "buildResources": "."
    },
    "files": [
      "main.js",
      "preload.js",
      "splash.html",
      "out/**/*",
      "higdss_backend/**/*",
      "logo.png",
      "logo.ico"
    ],
    "win": {
      "icon": "logo.ico",
      "target": [
        {
          "target": "nsis",
          "arch": ["x64"]
        },
        {
          "target": "portable",
          "arch": ["x64"]
        }
      ]
    },
    "nsis": {
      "oneClick": True,
      "perMachine": False,
      "allowElevation": True,
      "allowToChangeInstallationDirectory": False,
      "createDesktopShortcut": "always",
      "createStartMenuShortcut": True,
      "shortcutName": "HIGDSS",
      "installerIcon": "logo.ico",
      "uninstallerIcon": "logo.ico",
      "installerHeaderIcon": "logo.ico",
      "runAfterFinish": True,
      "deleteAppDataOnUninstall": True
    },
    "portable": {
      "artifactName": "HIGDSS-Portable.exe"
    }
  }
}

with open(r"c:\1 D drive\youtube\NIH-GDSS\desktop\package.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)

print("Saved clean package.json with oneClick NSIS setup")
