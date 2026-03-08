'use strict';

// modules/workqueue.js
// Lightweight in-process queue for heavy media tasks.

function TassWorkQueue() {
    this.pending = [];
    this.running = 0;
    this.concurrency = parseInt(CONF.media_worker_concurrency || '2', 10) || 2;
    this.maxQueue = parseInt(CONF.media_worker_queue_max || '100', 10) || 100;
}

TassWorkQueue.prototype.stats = function() {
    return {
        running: this.running,
        pending: this.pending.length,
        concurrency: this.concurrency,
        maxQueue: this.maxQueue
    };
};

TassWorkQueue.prototype.enqueue = function(name, taskFn, callback) {
    if ((this.pending.length + this.running) >= this.maxQueue) {
        return callback(new Error('Media queue is full'));
    }
    this.pending.push({
        name: name || 'task',
        taskFn: taskFn,
        callback: callback || function() {}
    });
    this._drain();
};

TassWorkQueue.prototype._drain = function() {
    var self = this;
    while (self.running < self.concurrency && self.pending.length) {
        var item = self.pending.shift();
        self.running++;
        item.taskFn(function(err, result) {
            self.running--;
            try { item.callback(err || null, result); } catch (e) {}
            self._drain();
        });
    }
};

var instance = new TassWorkQueue();
module.exports = instance;
