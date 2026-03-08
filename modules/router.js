'use strict';

// modules/router.js
// TassMessageRouter — Normalizes all Zapwize webhook payloads into a standard internal format

function TassMessageRouter() {}

// Supported message types
TassMessageRouter.TYPES = {
    TEXT: 'text',
    IMAGE: 'image',
    VOICE: 'voice',
    VIDEO: 'video',
    DOCUMENT: 'document',
    LOCATION: 'location',
    CONTACT: 'contact',
    STICKER: 'sticker',
    POLL: 'poll',
    REACTION: 'reaction',
    UNKNOWN: 'unknown'
};

/*
    Parses a Zapwize webhook payload into a normalized TassMessage object.
    Returns null if payload is invalid or should be ignored.

    TassMessage schema:
    {
        id          : String   — original message ID
        phone       : String   — sender phone (no +)
        chatId      : String   — full chat ID (e.g. 22656920671@s.whatsapp.net)
        countryCode : String   — e.g. '226'
        pushName    : String   — display name
        type        : String   — one of TassMessageRouter.TYPES
        isGroup     : Boolean
        isTagged    : Boolean  — was Tass mentioned in group?
        isFromMe    : Boolean
        group       : { id, name }
        text        : String   — extracted text content (null for media)
        media       : {        — populated for media messages
            url, name, ext, size, type, caption
        } | null
        location    : { lat, lng } | null
        raw         : Object   — original payload
        timestamp   : Number   — unix ms
    }
*/
TassMessageRouter.prototype.normalize = function(payload) {
    if (!payload || !payload.type || !payload.from) {
        return null;
    }

    var statusEnabled = String(CONF.respond_to_status_messages || '').toLowerCase() === 'true' ||
        CONF.respond_to_status_messages === true || CONF.respond_to_status_messages === 1;
    var from = payload.from || {};
    var chatId = payload.chatid || '';
    var fromId = from.id || '';
    var isStatus = payload.isstatus === true ||
        payload.type === 'status' ||
        chatId === 'status@broadcast' ||
        /@status\b/i.test(chatId) ||
        fromId === 'status@broadcast' ||
        /@status\b/i.test(fromId);

    // Ignore status updates unless explicitly enabled in config.
    if (isStatus && !statusEnabled) {
        return null;
    }

    // Ignore messages sent by the bot itself
    if (payload.from && payload.from.fromMe === true) {
        return null;
    }

    // Ignore reactions silently (no meaningful response)
    if (payload.type === 'reaction') {
        return null;
    }

    var group   = payload.group || {};
    var isGroup = payload.isgroup === true;

    var msg = {
        id          : payload.id || '',
        phone       : from.number || '',
        chatId      : payload.chatid || (from.number + '@s.whatsapp.net'),
        countryCode : from.countrycode || '',
        pushName    : from.pushname || from.number || 'User',
        type        : this._mapType(payload.type),
        isGroup     : isGroup,
        isStatus    : isStatus,
        isTagged    : payload.istag === true,
        isFromMe    : from.fromMe === true,
        group       : { id: group.id || '', name: group.name || '' },
        text        : null,
        media       : null,
        location    : null,
        raw         : payload,
        timestamp   : Date.now()
    };

    // Extract content by type
    switch (msg.type) {
        case 'text':
            msg.text = (typeof payload.content === 'string') ? payload.content.trim() : '';
            break;

        case 'image':
        case 'video':
        case 'voice':
        case 'document':
        case 'sticker':
            if (payload.content && typeof payload.content === 'object') {
                msg.media = {
                    url     : payload.content.url || '',
                    name    : payload.content.name || '',
                    ext     : payload.content.ext || '',
                    size    : payload.content.size || 0,
                    mimeType: payload.content.type || '',
                    caption : (payload.content.custom && payload.content.custom.caption)
                                ? payload.content.custom.caption
                                : null
                };
                // Caption can serve as text instruction for images
                if (msg.media.caption) {
                    msg.text = msg.media.caption.trim();
                }
            }
            break;

        case 'location':
            if (typeof payload.content === 'string') {
                var parts = payload.content.replace(/['"]/g, '').split(',');
                if (parts.length >= 2) {
                    msg.location = {
                        lat: parseFloat(parts[0].trim()),
                        lng: parseFloat(parts[1].trim())
                    };
                }
            }
            break;

        case 'contact':
            msg.text = typeof payload.content === 'string' ? payload.content : JSON.stringify(payload.content);
            break;

        case 'poll':
            if (typeof payload.content === 'string') {
                try {
                    var poll = JSON.parse(payload.content);
                    msg.text = 'Poll: ' + poll.name + '. Options: ' +
                        (poll.options || []).map(function(o) { return o.optionName; }).join(', ');
                } catch (e) {
                    msg.text = payload.content;
                }
            }
            break;
    }

    return msg;
};

TassMessageRouter.prototype._mapType = function(raw) {
    var map = {
        text: 'text', image: 'image', voice: 'voice', video: 'video',
        document: 'document', location: 'location', contact: 'contact',
        sticker: 'sticker', poll: 'poll', reaction: 'reaction', status: 'text'
    };
    return map[raw] || 'unknown';
};

// Should Tass respond to this message in a group?
TassMessageRouter.prototype.shouldRespondInGroup = function(msg, respondMode) {
    if (!msg.isGroup) return true;

    // If mode is 'always', respond to everything
    if (respondMode === 'always') return true;

    // Default: only respond when tagged
    return msg.isTagged === true;
};

var instance = new TassMessageRouter();
module.exports = instance;
