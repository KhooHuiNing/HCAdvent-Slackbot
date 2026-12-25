# HCAdvent-Slackbot

Slackey the lackey has the following features:
(1) Keybash welcome message
    sends a string with a random length and random letters (prioritising the home row)
    this can also be activated with "/keybash [length of keybash]"
(2) Nap timer command
    activated by "/naptimer [time in minutes]"
    it checks if the number it enters is correct and accepts times between 1 minute and 2 hours
    perodically issues "zzz"s (random length) to show that Slackey is slacking on the job
(3) Stop timer command
    activated by "/stoptimer [no input]"
    it checks if the user has started a timer and stops the timer that is started
(4) Sleeper agent phrase
    A specific phrase ("ho ho ho", don't tell anyone) changes Slackeys answers and welcome message ...


Link to Slack API:
https://app.slack.com/app-settings/T0266FRGM/A0CTNF5J607/general

Commands to start it in vscode:
npm run dev
ngrok http 3000