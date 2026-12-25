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


let command_users:string[]=[];
let used_users:string[]=[];
let agent_time=0;

// starts loop
(async () => {
    let call
    app.event("member_joined_channel", async ({event,client,say}) => {
        if (event.channel === process.env.CHANNEL_ID && agent_time<1) {
            
            const userinfo = await client.users.info({ user: event.user});
            let username = userinfo.user?.profile?.display_name || userinfo.user?.real_name || userinfo.user?.name || keybash(5);

            let bash = keybash(RandomInt(17,25));
            const index = RandomInt(0,bash.length-1);
            bash = "zzz" + bash.slice(0,index) + username + bash.slice(index);

            await say(bash);
            // app.logger.info('we received contact!');
            await say(`Sorry, slackey was keyboard bashing but welcome to the channel, <@${event.user}>!`);

        } else if (event.channel === process.env.CHANNEL_ID) {
            
            const userinfo = await client.users.info({ user: event.user});
            let username = userinfo.user?.profile?.display_name || userinfo.user?.real_name || userinfo.user?.name;
            await say (`Hello, <@${event.user}>! shhhh, my boss is watching... but I'll add "${username}" onto the nice list :)`)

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



    app.command("/naptimer", async ({ command, ack, say, respond, client}) => {
        await ack();
        if (agent_time <1) {call='zzz'}
        let time =60;

        if (!command.text.trim() || Number.isNaN(Number(command.text)) || Number(command.text)<=0) {
            await respond({text: "Hey! this is against the rules! Give me a real time ;<", response_type: "ephemeral"});
            return;
        }

        if (Number(command.text)>120) {
            await respond({text: "that is sleep not a nap :(", response_type: "ephemeral"});
            await respond({text: "Nap Time capped at 2 hours!", response_type: "ephemeral"});
            return;
        } else if (Number(command.text)<1) {
            await respond({text: "what in the power nap?!?", response_type: "ephemeral"});
            await respond({text: "Can you even sleep in under a minute?", response_type: "ephemeral"});
            return;
        }

        if (used_users.includes(command.user_id)) {
            await respond({text: "I already set a timer for you! Please cancel it first with /stoptimer", response_type: "ephemeral"});
            return;
        }

        await say(`Starting a timer for ${Number(command.text)} minutes!`);

        used_users.push(command.user_id)
        time = Number(command.text) * 60;

        let totaltime = 0;
        let intervaltime = RandomInt(10,20);

        while (totaltime < time) {
            totaltime += intervaltime;
            app.logger.info(intervaltime);
            await sleep(intervaltime*1000);
            if (command_users.includes(command.user_id)) {
                command_users = command_users.filter((id) => id !== command.user_id); //remove from list
                used_users = used_users.filter((id) => id !== command.user_id);
                await say (`Stopped <@${command.user_id}>'s timer`)
                return;
            }
            call=catchzs()
            if (agent_time<1) {await say(call)}
            // else {await say ("oop im awake now")}

            intervaltime = RandomInt(10,20);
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
        used_users = used_users.filter((id) => id !== command.user_id);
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


    app.message('ho ho ho', async ({message, say}) => {
        if (message.subtype !== undefined || !('user' in message)) return;

        agent_time+=1;
        
        // const userinfo = await client.users.info({ user: message.user});
        // let username = userinfo.user?.profile?.display_name || userinfo.user?.real_name || userinfo.user?.name || "";
        // if (username!="") {
        //     username=" "+username
        // }

        await say ({text: `Slackey was a sleeper agent! <@${message.user}> triggered it with this message!`, thread_ts: message.thread_ts || message.ts});
        await sleep(120 * 1000);
        agent_time-=1;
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

    app.command("/stoptimer", async ({command, ack}) => {
        await ack();
        if (used_users.includes(command.user_id)) {
            command_users.push(command.user_id)
        }
    }) 

}) ();