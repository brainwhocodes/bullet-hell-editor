/**
 * Event bus unit tests.
 *
 * @module tests/unit/services/EventBus
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { EventBus } from '../../../src/renderer/src/services/EventBus'
import type { GameEventType, GameEventData } from '../../../src/renderer/src/services/EventBus'

describe('EventBus', () => {
  let eventBus: EventBus

  beforeEach(() => {
    eventBus = new EventBus()
  })

  describe('on', () => {
    it('should subscribe to an event', () => {
      const listener = vi.fn()
      eventBus.on('game:start', listener)

      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener).toHaveBeenCalledTimes(1)
    })

    it('should not call listener for different event types', () => {
      const listener = vi.fn()
      eventBus.on('game:start', listener)

      eventBus.emit('game:stop', { timestamp: Date.now() })

      expect(listener).not.toHaveBeenCalled()
    })

    it('should return a subscription with unsubscribe', () => {
      const listener = vi.fn()
      const subscription = eventBus.on('game:start', listener)

      subscription.unsubscribe()
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener).not.toHaveBeenCalled()
    })

    it('should allow multiple listeners for same event', () => {
      const listener1 = vi.fn()
      const listener2 = vi.fn()

      eventBus.on('game:start', listener1)
      eventBus.on('game:start', listener2)
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener1).toHaveBeenCalledTimes(1)
      expect(listener2).toHaveBeenCalledTimes(1)
    })
  })

  describe('onAll', () => {
    it('should receive all events', () => {
      const listener = vi.fn()
      eventBus.onAll(listener)

      eventBus.emit('game:start', { timestamp: Date.now() })
      eventBus.emit('game:stop', { timestamp: Date.now() })

      expect(listener).toHaveBeenCalledTimes(2)
    })

    it('should return a subscription with unsubscribe', () => {
      const listener = vi.fn()
      const subscription = eventBus.onAll(listener)

      subscription.unsubscribe()
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener).not.toHaveBeenCalled()
    })
  })

  describe('once', () => {
    it('should only trigger once', () => {
      const listener = vi.fn()
      eventBus.once('game:start', listener)

      eventBus.emit('game:start', { timestamp: Date.now() })
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener).toHaveBeenCalledTimes(1)
    })
  })

  describe('off', () => {
    it('should remove all listeners for an event type', () => {
      const listener1 = vi.fn()
      const listener2 = vi.fn()

      eventBus.on('game:start', listener1)
      eventBus.on('game:start', listener2)
      eventBus.off('game:start')
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener1).not.toHaveBeenCalled()
      expect(listener2).not.toHaveBeenCalled()
    })
  })

  describe('clear', () => {
    it('should remove all listeners', () => {
      const listener1 = vi.fn()
      const listener2 = vi.fn()

      eventBus.on('game:start', listener1)
      eventBus.onAll(listener2)
      eventBus.clear()

      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener1).not.toHaveBeenCalled()
      expect(listener2).not.toHaveBeenCalled()
    })
  })

  describe('emit', () => {
    it('should add timestamp if not present', () => {
      const listener = vi.fn()
      eventBus.on('game:start', listener)

      eventBus.emit('game:start', {} as GameEventData)

      expect(listener).toHaveBeenCalled()
      const eventData = listener.mock.calls[0][0]
      expect(eventData.timestamp).toBeDefined()
    })

    it('should preserve provided timestamp', () => {
      const listener = vi.fn()
      eventBus.on('game:start', listener)
      const timestamp = 12345

      eventBus.emit('game:start', { timestamp })

      const eventData = listener.mock.calls[0][0]
      expect(eventData.timestamp).toBe(timestamp)
    })

    it('should catch errors in listeners', () => {
      const errorListener = vi.fn(() => {
        throw new Error('Test error')
      })
      const normalListener = vi.fn()

      eventBus.on('game:start', errorListener)
      eventBus.on('game:start', normalListener)

      // Should not throw
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(errorListener).toHaveBeenCalled()
      expect(normalListener).toHaveBeenCalled()
    })

    it('should store events in history', () => {
      eventBus.emit('game:start', { timestamp: Date.now() })
      eventBus.emit('game:stop', { timestamp: Date.now() })

      const history = eventBus.getHistory()

      expect(history).toHaveLength(2)
      expect(history[0].type).toBe('game:start')
      expect(history[1].type).toBe('game:stop')
    })
  })

  describe('pause/resume', () => {
    it('should not dispatch events when paused', () => {
      const listener = vi.fn()
      eventBus.on('game:start', listener)

      eventBus.pause()
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener).not.toHaveBeenCalled()
    })

    it('should dispatch events after resume', () => {
      const listener = vi.fn()
      eventBus.on('game:start', listener)

      eventBus.pause()
      eventBus.resume()
      eventBus.emit('game:start', { timestamp: Date.now() })

      expect(listener).toHaveBeenCalled()
    })

    it('should report paused state correctly', () => {
      expect(eventBus.isPaused()).toBe(false)
      eventBus.pause()
      expect(eventBus.isPaused()).toBe(true)
      eventBus.resume()
      expect(eventBus.isPaused()).toBe(false)
    })
  })

  describe('history', () => {
    it('should limit history size', () => {
      // Default max is 100
      for (let i = 0; i < 150; i++) {
        eventBus.emit('game:start', { timestamp: i })
      }

      const history = eventBus.getHistory()
      expect(history.length).toBe(100)
    })

    it('should clear history', () => {
      eventBus.emit('game:start', { timestamp: Date.now() })
      eventBus.clearHistory()

      expect(eventBus.getHistory()).toHaveLength(0)
    })
  })

  describe('listenerCount', () => {
    it('should return correct listener count', () => {
      expect(eventBus.listenerCount('game:start')).toBe(0)

      eventBus.on('game:start', vi.fn())
      eventBus.on('game:start', vi.fn())

      expect(eventBus.listenerCount('game:start')).toBe(2)
    })
  })

  describe('eventTypes', () => {
    it('should return all event types with listeners', () => {
      eventBus.on('game:start', vi.fn())
      eventBus.on('game:stop', vi.fn())

      const types = eventBus.eventTypes()

      expect(types).toContain('game:start')
      expect(types).toContain('game:stop')
    })
  })

  describe('custom events', () => {
    it('should support custom event types', () => {
      const listener = vi.fn()
      eventBus.on('custom:myEvent' as GameEventType, listener)

      eventBus.emit('custom:myEvent' as GameEventType, { timestamp: Date.now() })

      expect(listener).toHaveBeenCalled()
    })
  })
})
