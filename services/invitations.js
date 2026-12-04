const crypto = require('crypto');

function createInvitationService(store) {
  function request(did) {
    return store.update(`invitation_${did}`, existing => existing || {
      id: crypto.randomBytes(16).toString('hex'),
      did,
      status: 'requested',
      requestedAt: Date.now(),
    });
  }

  function get(did) {
    return store.get(`invitation_${did}`);
  }

  function decide(did, status, decidedBy) {
    if (!['invited', 'declined'].includes(status)) throw new Error('invalid_invitation_status');
    return store.update(`invitation_${did}`, existing => {
      if (!existing) throw new Error('invitation_request_not_found');
      return { ...existing, status, decidedBy, decidedAt: Date.now() };
    });
  }

  return { request, get, decide };
}

module.exports = { createInvitationService };
