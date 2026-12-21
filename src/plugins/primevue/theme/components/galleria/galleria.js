import { GalleriaScheme } from '@webitel/styleguide/component-schemes';

const galleria = {
	root: GalleriaScheme.sizes,
	colorScheme: GalleriaScheme.colorScheme,

	css: ({ dt }) => `
    .p-galleria-mask {
      z-index: ${dt('galleria.mask.zIndex')} !important;
    }

    .wt-galleria__image-container--preview {
      width: ${dt('galleria.activeImageContainer.width')};
      height: ${dt('galleria.activeImageContainer.height')};
      background: ${dt('galleria.activeImageContainer.background')};
    }

    .wt-galleria__image--fullscreen {
      height: ${dt('galleria.fullscreenImage.maxHeight')};
      width: ${dt('galleria.fullscreenImage.maxWidth')};
    }

    .wt-galleria__thumbnail {
      width: ${dt('galleria.thumbnailImage.width')};
      height: ${dt('galleria.thumbnailImage.height')};
    }

    /* half opacity alone hardly tells pale thumbnails apart */
    .p-galleria-thumbnail-item-current .wt-galleria__thumbnail {
      outline: 2px solid ${dt('galleria.indicatorButton.activeBackground')};
      outline-offset: -2px;
    }

    .p-galleria-nav-button svg {
      fill: ${dt('galleria.navButton.color')};
    }

    .p-galleria-nav-button:hover svg {
      fill: ${dt('galleria.navButton.hoverColor')};
    }

    .p-galleria-thumbnail-nav-button svg {
      fill: ${dt('galleria.thumbnailNavButton.color')};
    }

    .p-galleria-thumbnail-nav-button:hover svg {
      fill: ${dt('galleria.thumbnailNavButton.hoverColor')};
    }

    .p-galleria-close-button svg {
      fill: ${dt('galleria.closeButton.color')};
    }

    .p-galleria-close-button:hover svg {
      fill: ${dt('galleria.closeButton.hoverColor')};
    }

    .wt-galleria__footer {
      background: ${dt('galleria.footer.background')};
      padding: ${dt('galleria.footer.padding')};
    }

    .wt-galleria__footer-info {
      color: ${dt('galleria.footer.color')};
    }
  `,
};

export default galleria;
