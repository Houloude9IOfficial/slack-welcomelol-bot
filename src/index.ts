import { App } from '@slack/bolt';
import { config } from 'dotenv';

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

app.command('/dailyquote', async ({command, ack, respond}) => {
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
});

await app.start(process.env.PORT || 3000)

app.logger.info('Bot running :)')
})();