chrome.devtools.panels.create(
    "APIReq+",
    null, // iconPath
    "src/panel/index.html",
    (panel) => {
        console.log("APIReq+ panel created");
    }
);
