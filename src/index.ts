import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App ({
    token:process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function RandomInt (mina: number, maxa: number): number {
    const min = Math.ceil(mina);
    const max = Math.floor(maxa);
    return Math.floor(Math.random() * (max-min+1)+min);
}

function keybash (leng: number=20): string {
    let bash: string = "";
    const chara: string = "asdfjkl;;;;ghaassddffjjkkllasdfjklffggwwiivvbbqertyuopzxcvm";
    
    for (let i=0; i<leng; i++) {
        let index = RandomInt(0,chara.length-1)
        let letter = chara[index]
        bash+=letter
    }

    return bash
}

(async () => {
    app.event("member_joined_channel", async ({event,client,say}) => {
        if (event.channel === process.env.CHANNEL_ID) {
            
            const userinfo = await client.users.info({ user: event.user});
            let username = userinfo.user?.profile?.display_name || userinfo.user?.real_name || userinfo.user?.name || keybash(5);

            let bash = keybash(RandomInt(17,25));
            const index = RandomInt(0,bash.length-1);
            bash = "zzz" + bash.slice(0,index) + username + bash.slice(index);

            await say(bash);
            app.logger.info('we received contact!');
            await say(`Sorry, slackey was keyboard bashing but welcome to the channel, <@${event.user}>!`);
        }
    });

    // function ringing(time: number, call: string) {
    //     let totaltime = 0
    //     let intervaltime = RandomInt(60,120)
    //     totaltime += intervaltime

    //     while (totaltime<time) {
    //         setTimeout(async () => {
    //             await say (call);
    //         },intervaltime)

    //         let intervaltime = RandomInt(60,120)
    //         totaltime += intervaltime
    //     }

    // }

    function catchzs():string {
        let z=""
        const numb =RandomInt(2,7)
        for (let i = 0; i<numb; i++) {
            z+="z"
        }
        return z
    }

    app.command("/naptimer", async ({ command, ack, say, client}) => {
        await ack();
        let call='zzz';
        let time =60;

        if (!command.text.trim() || Number.isNaN(Number(command.text)) || Number(command.text)<=0) {
            await say("Hey! this is against the rules! Give me a real time ;<");
            return;
        }

        if (Number(command.text)>120) {
            await say("that is sleep not a nap :(")
            await say("Nap Time capped at 2 hours!")
            return;
        } else if (Number(command.text)<1) {
            await say("what in the power nap?!?")
            await say("Can you even sleep in under a minute?")
            return;
        }

        await say(`Starting a timer for ${Number(command.text)} minutes!`);

        time = Number(command.text) * 60;

        let totaltime = 0;
        let intervaltime = RandomInt(10,20);
        totaltime += intervaltime;

        while (totaltime < time) {
            app.logger.info(intervaltime);
            await sleep(intervaltime*1000);
            call=catchzs()
            await say(call)

            intervaltime = RandomInt(10,20);
            totaltime += intervaltime;
        }

        if (totaltime!=time) {
            sleep(time-totaltime);
        }

        const userinfo = await client.users.info({ user: command.user_id});
        let username = userinfo.user?.profile?.display_name || userinfo.user?.real_name || userinfo.user?.name || "";
        if (username!="") {
            username=" "+username
        }
        await say (`Ring ring${username}! you ought to wake up now!!`)
    });

    await app.start(Number(process.env.PORT) || 3000);

    app.logger.info('Your Slack bot is running!');

    app.command("/keybash", async ({command,ack,say})=>{
        await ack();

        if (!command.text.trim() || Number.isNaN(Number(command.text)) || Number(command.text)<=0) {
            await say("You woke Slackey! Shame on you :(");
            return;
        }

        await say(keybash(Number(command.text)));
    });

//     try {
//     const result = await app.client.users.conversations({
//       types: "public_channel,private_channel",
//     });

//     const channels = result.channels?.map((c) => `${c.name} (${c.id})`) || [];
//     console.log("Bot is currently in these channels:", channels);
//   } catch (error) {
//     console.error("Failed to fetch bot channels:", error);
//   }
})();