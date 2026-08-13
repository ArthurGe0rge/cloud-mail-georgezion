# Keep `admin@georgezion.com` in CloudMail and forward it to Gmail

This setup keeps every inbound message in CloudMail. Only mail addressed to
`admin@georgezion.com` is additionally forwarded to a verified Gmail address.
Other addresses, such as `shop@georgezion.com`, remain CloudMail-only. Outbound
mail continues to use Resend.

## 1. Route inbound mail to the Worker

In **Cloudflare > Compute > Email Service > Email Routing**:

1. Add the Gmail address under **Destination Addresses** and complete its
   verification email. Email Workers can forward only to verified destinations.
2. Send the `georgezion.com` catch-all rule to the deployed CloudMail Worker.
3. Do not create a second `admin@georgezion.com -> Gmail` routing rule. Rules
   with the same pattern do not both run; the Worker must perform the second
   delivery after CloudMail stores the message.

The intended inbound path is:

```text
*@georgezion.com -> CloudMail Worker
  -> save every message in CloudMail
  -> if To is admin@georgezion.com, forward to Gmail
```

Cloudflare references:

- [Email Routing rules and verified destination addresses](https://developers.cloudflare.com/email-service/configuration/email-routing-addresses/)
- [Email Worker `message.forward()` API](https://developers.cloudflare.com/email-service/api/route-emails/email-handler/)

## 2. Configure CloudMail forwarding

Open the CloudMail administrator page and go to **System Settings > Email Push**.

1. Open **Forwarding to External Email**.
2. Add the verified Gmail destination and enable forwarding.
3. Open **Forwarding Rules**.
4. Select **Rules**, add only `admin@georgezion.com`, and save.

CloudMail stores the parsed message and attachments before it evaluates this
forwarding rule. The expected result is:

| Recipient | Stored in CloudMail | Forwarded to Gmail |
| --- | --- | --- |
| `admin@georgezion.com` | Yes | Yes |
| `shop@georgezion.com` | Yes | No |
| Other `@georgezion.com` addresses | Yes | No |

If unregistered catch-all addresses should also be archived, enable **No
Recipient** in **System Settings > Email Settings**. Otherwise create each
mailbox in CloudMail before testing it.

## 3. Keep Resend for outbound mail

Configure the Resend token for `georgezion.com` in **System Settings > Email
Settings**. Do not commit the API key to this repository.

To reply as `admin@georgezion.com` directly from Gmail, add that address under
Gmail's **Send mail as** settings and use Resend SMTP:

```text
Host: smtp.resend.com
Username: resend
Password: <Resend API key>
Port: 465 (implicit TLS) or 587 (STARTTLS)
```

See [Resend SMTP documentation](https://resend.com/docs/send-with-smtp) for the
current port and TLS options. Messages sent directly from Gmail through SMTP
will appear in Resend but are not automatically added to CloudMail's Sent
folder.

## 4. Verify the result

Send two test messages from an unrelated external account:

1. One to `admin@georgezion.com`: confirm it appears in both CloudMail and Gmail.
2. One to `shop@georgezion.com`: confirm it appears only in CloudMail.

If forwarding fails while local storage succeeds, first confirm that the Gmail
destination is marked **Verified** in Cloudflare, then inspect Email Routing's
Activity Log and the Worker's logs.
