import { App } from '@slack/bolt';
import { config } from 'dotenv';
import { channel } from 'node:diagnostics_channel';

const repo_url = 'https://github.com/Houloude9IOfficial/slack-welcomelol-bot'
const mygithub = 'https://github.com/Houloude9IOfficial'

interface quote {
    quote: string,
    author: string;
}

config();

const app = new App ({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

(async () => {
app.event('member_joined_channel', async ({event, say}) => {
    if (event.channel === process.env.CHANNEL_ID) {
        await say(`Ladies & Gentlemen, <@${event.user}> has ented this channel lol. Shall i ban him?`)
    }
})

app.command('/dailyquote', async ({command, ack, respond, client}) => {
    await ack();
    const url = 'https://geek-quote-api.vercel.app/v1/quote'
    let fullquote: string = '';
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json() as quote;
    fullquote = `_”${String(result.quote)}”_ - *${String(result.author)}*`
  } catch (error) {
    console.error(error);
    await respond({text: "Couldn't get a quote right now, please try again later.", replace_original: true, response_type: "ephemeral"})
    return;
  }
    

  await respond({text: fullquote, response_type: 'in_channel'});
    await client.reactions.add({
      channel: command.channel_id,
      timestamp: String(Date.now()),
      name: 'eyes',
    });
});

app.message('code', async ({message, client, say}) => {
    client.reactions.add({
        timestamp: message.ts,
        name: "eyes",
        channel: message.channel
    })
    
    await say({
        text: "How did you find this keyword???? LOL, anyway this bot is for advent day 4 :)",})
    say({
	    blocks: [
		{
			"type": "actions",
			"elements": [
				{
					"type": "button",
					"text": {
						"type": "plain_text",
						"text": "My GitHub",
						"emoji": false
					},
					"action_id": "mygithub",
				},
				{
					"type": "button",
					"text": {
						"type": "plain_text",
						"text": "Source Code",
						"emoji": false
					},
					"action_id": "sourcecode"
				}
			]
		}
	]
    })
});

app.action('sourcecode', async ({ ack, respond }) => {
  await ack();
  respond(`The bot's source code is here: ${repo_url}.`)
});

app.action('mygithub', async ({ ack, respond }) => {
  await ack();
  respond(`My GitHub profile is here: ${mygithub}.`)
});


await app.start(process.env.PORT || 3000)

app.logger.info('Bot running :)')
})();