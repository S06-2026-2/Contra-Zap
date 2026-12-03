// Substitui `node:events` quando o motor (game/GameController.js) roda no
// navegador, na rota /apresentacao. Quem troca o import é o plugin
// motorNoNavegador do public/app/vite.config.js. Cobre só o que o
// GameController usa: on/off/once/emit/removeAllListeners.
export class EventEmitter {
    constructor() {
        this._ouvintes = new Map();
    }

    on(evento, ouvinte) {
        if (!this._ouvintes.has(evento)) this._ouvintes.set(evento, []);
        this._ouvintes.get(evento).push(ouvinte);
        return this;
    }

    addListener(evento, ouvinte) {
        return this.on(evento, ouvinte);
    }

    once(evento, ouvinte) {
        const umaVez = (...args) => {
            this.off(evento, umaVez);
            ouvinte.apply(this, args);
        };
        return this.on(evento, umaVez);
    }

    off(evento, ouvinte) {
        const lista = this._ouvintes.get(evento);
        if (lista) this._ouvintes.set(evento, lista.filter((o) => o !== ouvinte));
        return this;
    }

    removeListener(evento, ouvinte) {
        return this.off(evento, ouvinte);
    }

    removeAllListeners(evento) {
        if (evento === undefined) this._ouvintes.clear();
        else this._ouvintes.delete(evento);
        return this;
    }

    listenerCount(evento) {
        return this._ouvintes.get(evento)?.length ?? 0;
    }

    emit(evento, ...args) {
        const lista = this._ouvintes.get(evento);
        if (!lista?.length) return false;
        for (const ouvinte of [...lista]) ouvinte.apply(this, args);
        return true;
    }
}

export default EventEmitter;
