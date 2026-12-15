import { describe, expect, test } from 'vitest'

import { containsPrivateInvite } from './private-invites'

const groupHost = ['chat', 'whatsapp', 'com'].join('.')
const invite = `https://${groupHost}/example-invite-token`

describe('private invite detection', () => {
  test.each([
    invite,
    invite.toUpperCase(),
    invite.replaceAll('/', '\\/'),
    invite.replaceAll('.', '\\u002e'),
    invite.replaceAll('.', '\\x2e'),
    encodeURIComponent(invite),
    encodeURIComponent(encodeURIComponent(invite)),
    invite.replaceAll('/', '&#47;'),
    invite.replaceAll('.', '&#x2e;'),
    invite.replaceAll('/', '&sol;'),
    `https://${['wa', 'me'].join('.')}/example-phone`,
    `https://${['api', 'whatsapp', 'com'].join('.')}/send?phone=example`,
    `https://${['whatsapp', 'com'].join('.')}/channel/example`,
    ['whatsapp:', '//chat?code=example'].join('')
  ])('rejects private destination encoding %#', value => {
    expect(containsPrivateInvite(value)).toBe(true)
  })

  test.each([
    'Ask a friend in WhatsApp for an invitation.',
    `a[href*="${groupHost}"]`,
    'https://faq.whatsapp.com/',
    'https://cult.santi020k.com/tech/',
    'width: 100%; malformed escape %ff; &#99999999;'
  ])('allows public copy and incomplete references %#', value => {
    expect(containsPrivateInvite(value)).toBe(false)
  })
})
