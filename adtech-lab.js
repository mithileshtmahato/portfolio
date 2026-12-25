"use strict";
const search = document.querySelector('#search');
const status = document.querySelector('#status');
const buttons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.tool')];
let category = 'All';
function update(){
 const query = search.value.trim().toLowerCase();
 let count = 0;
 cards.forEach(card => {
  const match = (category === 'All' || card.dataset.category === category) && (status.value === 'all' || card.dataset.status === status.value) && card.textContent.toLowerCase().includes(query);
  card.hidden = !match; if(match) count++;
 });
 document.querySelector('#count').textContent = `${count} project${count === 1 ? '' : 's'}`;
 document.querySelector('#empty').hidden = count !== 0;
}
buttons.forEach(button => button.addEventListener('click', () => {
 category = button.dataset.filter;
 buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
 update();
}));
search.addEventListener('input', update);
status.addEventListener('change', update);
update();
