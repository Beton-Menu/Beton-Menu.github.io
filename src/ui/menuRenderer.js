function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderButton({ id, label, role, activeId, className }) {
  const isActive = id === activeId;

  return `
    <button
      class="${className}${isActive ? ' active' : ''}"
      data-role="${role}"
      data-id="${escapeHtml(id)}"
      type="button"
      aria-pressed="${isActive}"
    >
      ${escapeHtml(label)}
    </button>
  `;
}

function renderItem(item) {
  return `
    <article class="menu-item">
      <div class="menu-item__top">
        <span class="menu-item__name">${escapeHtml(item.name)}</span>
        ${item.price ? `<span class="menu-item__price">${escapeHtml(item.price)}</span>` : ''}
      </div>

      ${
        item.description
          ? `<div class="menu-item__description">${escapeHtml(item.description)}</div>`
          : ''
      }
    </article>
  `;
}

function renderGroupItems(group) {
  const hasRealTitle =
    group.title &&
    !/^Группа\s+\d+$/i.test(String(group.title).trim());

  return `
    <div class="menu-list">
      ${hasRealTitle ? `<h3 class="group-title">${escapeHtml(group.title)}</h3>` : ''}
      ${group.items.map(renderItem).join('')}
    </div>
  `;
}

function renderGroupsFirstSection(section, selectedGroup, activeGroupId) {
  return `
    <section class="menu-section">
      <h2 class="section-title">${escapeHtml(section.title)}</h2>
      ${section.subtitle ? `<p class="section-subtitle">${escapeHtml(section.subtitle)}</p>` : ''}

      <div class="menu-group-nav">
        ${section.groups
          .map((group) =>
            renderButton({
              id: group.id,
              label: group.label,
              role: 'group',
              activeId: activeGroupId,
              className: 'subcategory-btn menu-group-nav__button',
            }),
          )
          .join('')}
      </div>

      ${
        selectedGroup
          ? `
            <div class="menu-group-content">
              <div class="menu-list">
                ${selectedGroup.items.map(renderItem).join('')}
              </div>
            </div>
          `
          : `
            <p class="screen-message">${escapeHtml(section.groupSelectionHint)}</p>
          `
      }
    </section>
  `;
}

function renderSection(section, selectedGroup, activeGroupId) {
  if (section.navigationMode === 'groups-first') {
    return renderGroupsFirstSection(section, selectedGroup, activeGroupId);
  }

  return `
    <section class="menu-section" id="${escapeHtml(section.id)}">
      <h2 class="section-title">${escapeHtml(section.title)}</h2>
      ${section.subtitle ? `<p class="section-subtitle">${escapeHtml(section.subtitle)}</p>` : ''}
      ${section.groups.map(renderGroupItems).join('')}
    </section>
  `;
}

function renderKitchenItem(item) {
  const descriptionClass = item.inlineDescription
    ? 'kitchen-menu__description kitchen-menu__description--inline'
    : 'kitchen-menu__description';

  return `
    <li class="kitchen-menu__item">
      <div>
        <span class="kitchen-menu__item-name">${escapeHtml(item.name)}</span>
        ${item.description ? `<span class="${descriptionClass}">${escapeHtml(item.description)}</span>` : ''}
      </div>
      ${item.price ? `<span class="kitchen-menu__price">${escapeHtml(item.price)}</span>` : ''}
    </li>
  `;
}

function renderKitchenGroup(group) {
  return `
    <div class="kitchen-menu__group${group.title ? ' kitchen-menu__group--variants' : ''}">
      ${group.title ? `<h4 class="kitchen-menu__group-title">${escapeHtml(group.title)}</h4>` : ''}
      <ul class="kitchen-menu__items">
        ${group.items.map(renderKitchenItem).join('')}
      </ul>
      ${group.note ? `<p class="kitchen-menu__group-note">${escapeHtml(group.note)}</p>` : ''}
    </div>
  `;
}

function renderKitchenSection(section) {
  return `
    <section class="kitchen-menu__section" id="${escapeHtml(section.id)}">
      <h3 class="kitchen-menu__section-heading">
        ${escapeHtml(section.title)}
        ${section.price ? `<span class="kitchen-menu__price">${escapeHtml(section.price)}</span>` : ''}
      </h3>
      ${section.groups.map(renderKitchenGroup).join('')}
    </section>
  `;
}

function renderKitchenMenu(layout) {
  return `
    <article class="kitchen-menu" aria-labelledby="kitchen-menu-title">
      <div class="kitchen-menu__masthead">
        <h2 class="kitchen-menu__title" id="kitchen-menu-title">${escapeHtml(layout.title)}</h2>
        <p class="kitchen-menu__intro">${escapeHtml(layout.intro)}</p>
      </div>
      <p class="kitchen-menu__note">${escapeHtml(layout.note)}</p>
      <div class="kitchen-menu__columns">
        ${layout.columns
          .map((column, index) => `
            <div class="kitchen-menu__column">
              ${column.map(renderKitchenSection).join('')}
              ${index === layout.columns.length - 1 ? '<p class="kitchen-menu__logo" aria-hidden="true">Бет<span>о</span>н</p>' : ''}
            </div>
          `)
          .join('')}
        <p class="kitchen-menu__disclaimer">${escapeHtml(layout.disclaimer)}</p>
      </div>
    </article>
  `;
}

export class MenuRenderer {
  constructor({ categoriesContainer, subcategoriesContainer, contentContainer, footerContainer }) {
    this.categoriesContainer = categoriesContainer;
    this.subcategoriesContainer = subcategoriesContainer;
    this.contentContainer = contentContainer;
    this.footerContainer = footerContainer;
  }

  render(viewModel) {
    this.categoriesContainer.innerHTML = viewModel.categories
      .map((category) =>
        renderButton({
          ...category,
          role: 'category',
          activeId: viewModel.activeCategoryId,
          className: 'main-category-btn',
        }),
      )
      .join('');

    this.subcategoriesContainer.innerHTML = viewModel.sections
      .map((section) => viewModel.printLayout
        ? `<a class="subcategory-btn" href="#${escapeHtml(section.id)}">${escapeHtml(section.label)}</a>`
        : renderButton({
          ...section,
          role: 'section',
          activeId: viewModel.activeSectionId,
          className: 'subcategory-btn',
        }),
      )
      .join('');

    this.contentContainer.classList.toggle('menu-root--print', Boolean(viewModel.printLayout));
    this.contentContainer.innerHTML = viewModel.printLayout
      ? renderKitchenMenu(viewModel.printLayout)
      : renderSection(viewModel.activeSection, viewModel.selectedGroup, viewModel.activeGroupId);

    this.footerContainer.innerHTML = `
      <p>${escapeHtml(viewModel.venue.address)}</p>
      <p>${escapeHtml(viewModel.venue.phone)}</p>
      <p>${escapeHtml(viewModel.venue.copyright)}</p>
    `;
  }

  renderLoading() {
    this.contentContainer.innerHTML = `
      <section class="card screen-message">
        <p>Загрузка меню…</p>
      </section>
    `;
  }

  renderError(message) {
    this.contentContainer.innerHTML = `
      <section class="card screen-message screen-message--error">
        <p>${escapeHtml(message)}</p>
      </section>
    `;
  }
}
