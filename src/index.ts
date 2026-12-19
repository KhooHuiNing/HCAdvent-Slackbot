import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App ({
    token:process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

function RandomInt (mina: number, maxa: number): number {
    const min = Math.ceil(mina);
    const max = Math.floor(maxa);
    return Math.floor(Math.random() * (max-min+1)+min);
}

function keybash (leng: number=12): string {
    let bash: string = "";
    const chara: string = "aassddffjjkkllasdfjklffggwwiivvbbqertyuopzxcvm";
    
    for (let i=0; i<leng; i++) {
        let index = RandomInt(0,chara.length-1)
        let letter = chara[index]
        bash+=letter
    }

    return bash
}

(async () => {
    app.event("member_joined_channel", async ({event,say}) => {
        if (event.channel === process.env.CHANNEL_ID) {
            
            let bash = keybash()
            const index = RandomInt(0,bash.length-1)
            bash = "zzz" + bash.slice(0,index) + `<@${event.user}>` + bash.slice(index)

            await say(bash);
            app.logger.info('we received contact!');
            await say(`Sorry, slackey was keyboard bashing but welcome to the channel, <@${event.user}>`);
        }
    });

    app.command("/naptimer", async ({ command, ack, respond}) => {
        await ack();

        try {
            const message = command.text?.trim() || "You didn't provide any text to echo!";
            await respond(message);
        } catch (error) {
            app.logger.error("Error in /specialecho:", error);
        }
    });

    await app.start(Number(process.env.PORT) || 3000);

    app.logger.info('Your Slack bot is running!');

    try {
    const result = await app.client.users.conversations({
      types: "public_channel,private_channel",
    });

    const channels = result.channels?.map((c) => `${c.name} (${c.id})`) || [];
    console.log("Bot is currently in these channels:", channels);
  } catch (error) {
    console.error("Failed to fetch bot channels:", error);
  }
})();