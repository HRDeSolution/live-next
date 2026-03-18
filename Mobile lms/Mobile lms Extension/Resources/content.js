browser.runtime.sendMessage({ greeting: "hello" }).then((response) => {
});

browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
});
