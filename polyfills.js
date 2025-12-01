global.Event = class Event {
  constructor(type, eventInitDict = {}) {
    this.type = type;
    this.bubbles = !!eventInitDict.bubbles;
    this.cancelable = !!eventInitDict.cancelable;
    this.composed = !!eventInitDict.composed;
    this.defaultPrevented = false;
    this.timeStamp = Date.now();
    this.target = null;
    this.currentTarget = null;
    this.eventPhase = 0;
    this.isTrusted = false;
  }

  preventDefault() {
    if (this.cancelable) {
      this.defaultPrevented = true;
    }
  }

  stopPropagation() {
    this._stopPropagation = true;
  }

  stopImmediatePropagation() {
    this._stopImmediatePropagation = true;
    this._stopPropagation = true;
  }
};

global.CustomEvent = class CustomEvent extends global.Event {
  constructor(type, eventInitDict = {}) {
    super(type, eventInitDict);
    this.detail = eventInitDict.detail;
  }
};

global.MessageEvent = class MessageEvent extends global.Event {
  constructor(type, eventInitDict = {}) {
    super(type, eventInitDict);
    this.data = eventInitDict.data;
    this.origin = eventInitDict.origin || '';
    this.lastEventId = eventInitDict.lastEventId || '';
    this.source = eventInitDict.source || null;
    this.ports = eventInitDict.ports || [];
  }
};

global.CloseEvent = class CloseEvent extends global.Event {
  constructor(type, eventInitDict = {}) {
    super(type, eventInitDict);
    this.code = eventInitDict.code || 0;
    this.reason = eventInitDict.reason || '';
    this.wasClean = !!eventInitDict.wasClean;
  }
};

global.ErrorEvent = class ErrorEvent extends global.Event {
  constructor(type, eventInitDict = {}) {
    super(type, eventInitDict);
    this.message = eventInitDict.message || '';
    this.filename = eventInitDict.filename || '';
    this.lineno = eventInitDict.lineno || 0;
    this.colno = eventInitDict.colno || 0;
    this.error = eventInitDict.error;
  }
};

const patchEventTarget = () => {
  const EventTargetProto = global.EventTarget?.prototype;
  if (!EventTargetProto) return;

  const nativeDispatchEvent = EventTargetProto.dispatchEvent;

  Object.defineProperty(EventTargetProto, 'dispatchEvent', {
    value: function(event) {
      if (!event || typeof event !== 'object') {
        return nativeDispatchEvent.call(this, event);
      }

      if (event instanceof global.Event) {
        return nativeDispatchEvent.call(this, event);
      }

      const eventType = event.type || 'event';
      let newEvent;

      if (event.data !== undefined) {
        newEvent = new global.MessageEvent(eventType, {
          bubbles: event.bubbles,
          cancelable: event.cancelable,
          data: event.data,
        });
      } else if (event.code !== undefined) {
        newEvent = new global.CloseEvent(eventType, {
          bubbles: event.bubbles,
          cancelable: event.cancelable,
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean,
        });
      } else if (event.error !== undefined || event.message) {
        newEvent = new global.ErrorEvent(eventType, {
          bubbles: event.bubbles,
          cancelable: event.cancelable,
          error: event.error,
          message: event.message,
        });
      } else {
        newEvent = new global.Event(eventType, {
          bubbles: event.bubbles,
          cancelable: event.cancelable,
        });
      }

      for (const key in event) {
        if (
          key !== 'type' &&
          key !== 'bubbles' &&
          key !== 'cancelable' &&
          !(key in newEvent)
        ) {
          try {
            newEvent[key] = event[key];
          } catch (e) {
            // Ignore read-only properties
          }
        }
      }

      return nativeDispatchEvent.call(this, newEvent);
    },
    writable: true,
    configurable: true,
  });
};

setTimeout(patchEventTarget, 0);

if (global.EventTarget) {
  patchEventTarget();
}
