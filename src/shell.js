const byId = (id) => document.getElementById(id);
byId('back').addEventListener('click', () => window.desktop.back());
byId('forward').addEventListener('click', () => window.desktop.forward());
byId('reload').addEventListener('click', () => window.desktop.reload());
byId('home').addEventListener('click', () => window.desktop.home());
byId('minimize').addEventListener('click', () => window.desktop.minimize());
byId('maximize').addEventListener('click', () => window.desktop.toggleMaximize());
byId('close').addEventListener('click', () => window.desktop.close());
