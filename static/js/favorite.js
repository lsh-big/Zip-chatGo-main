
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'jipchatgo_favorites';

  const sampleProperties = [
    {
      id: 101,
      title: '광교 중흥S클래스',
      region: '광교',
      location: '수원시 영통구 원천동',
      type: '전세',
      price: '전세 7억 2,000',
      priceValue: 72000,
      area: 84,
      floor: '18층',
      rooms: 3,
      image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
      savedAt: 6
    },
    {
      id: 102,
      title: '광교 자연앤힐스테이트',
      region: '광교',
      location: '수원시 영통구 이의동',
      type: '매매',
      price: '매매 12억 8,000',
      priceValue: 128000,
      area: 84,
      floor: '22층',
      rooms: 3,
      image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
      savedAt: 5
    },
    {
      id: 103,
      title: '성복역 롯데캐슬 골드타운',
      region: '수지',
      location: '용인시 수지구 성복동',
      type: '월세',
      price: '월세 1억 / 240',
      priceValue: 240,
      area: 84,
      floor: '31층',
      rooms: 3,
      image: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=900&q=80',
      savedAt: 4
    },
    {
      id: 104,
      title: '판교 알파리움 2단지',
      region: '판교',
      location: '성남시 분당구 백현동',
      type: '전세',
      price: '전세 11억 5,000',
      priceValue: 115000,
      area: 96,
      floor: '15층',
      rooms: 4,
      image: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=900&q=80',
      savedAt: 3
    },
    {
      id: 105,
      title: '광교 호수마을 참누리레이크',
      region: '광교',
      location: '수원시 영통구 하동',
      type: '매매',
      price: '매매 10억 4,000',
      priceValue: 104000,
      area: 84,
      floor: '9층',
      rooms: 3,
      image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
      savedAt: 2
    },
    {
      id: 106,
      title: '수지 e편한세상 시티',
      region: '수지',
      location: '용인시 수지구 풍덕천동',
      type: '월세',
      price: '월세 5,000 / 165',
      priceValue: 165,
      area: 59,
      floor: '12층',
      rooms: 2,
      image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
      savedAt: 1
    }
  ];

  const grid = document.querySelector('#propertyGrid');
  const emptyState = document.querySelector('#emptyState');
  const resultCount = document.querySelector('#resultCount');
  const regionFilter = document.querySelector('#regionFilter');
  const typeFilter = document.querySelector('#typeFilter');
  const sortFilter = document.querySelector('#sortFilter');
  const clearButton = document.querySelector('#clearFavorites');

  let favorites = loadFavorites();

  function loadFavorites() {
    try {
      const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (Array.isArray(savedData)) {
        return savedData;
      }
    } catch (error) {
      console.error('관심매물을 불러오지 못했습니다.', error);
    }

    return [...sampleProperties];
  }

  function saveFavorites() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }

  function initializeRegionFilter() {
    const regions = [
      ...new Set(sampleProperties.map((property) => property.region))
    ];

    regions.forEach((region) => {
      const option = document.createElement('option');
      option.value = region;
      option.textContent = region;
      regionFilter.appendChild(option);
    });
  }

  function getFilteredProperties() {
    const selectedRegion = regionFilter.value;
    const selectedType = typeFilter.value;
    const selectedSort = sortFilter.value;

    const filteredProperties = favorites.filter((property) => {
      const matchesRegion =
        selectedRegion === 'all' ||
        property.region === selectedRegion;

      const matchesType =
        selectedType === 'all' ||
        property.type === selectedType;

      return matchesRegion && matchesType;
    });

    return filteredProperties.sort((first, second) => {
      if (selectedSort === 'low') {
        return first.priceValue - second.priceValue;
      }

      if (selectedSort === 'large') {
        return second.area - first.area;
      }

      return second.savedAt - first.savedAt;
    });
  }

  function createPropertyCard(property) {
    return `
      <article class="property-card">
        <div class="property-image">
          <img
            src="${property.image}"
            alt="${property.title} 매물 사진"
          >

          <span class="property-type">
            ${property.type}
          </span>

          <button
            class="heart-button"
            type="button"
            data-remove="${property.id}"
            aria-label="${property.title} 관심매물 해제"
          >
            <i class="ti ti-heart-filled"></i>
          </button>
        </div>

        <div class="property-info">
          <p class="property-location">
            <i class="ti ti-map-pin"></i>
            ${property.location}
          </p>

          <h2>${property.title}</h2>

          <p class="property-price">
            ${property.price}
          </p>

          <div class="property-meta">
            <span>${property.area}㎡</span>
            <span>${property.floor}</span>
            <span>방 ${property.rooms}</span>
          </div>

          <div class="property-bottom">
            <span>
              <i class="ti ti-clock"></i>
              최근 확인
            </span>

            <a
              class="detail-link"
              href="/templates/property/detail.html?id=${property.id}"
            >
              상세보기
              <i class="ti ti-chevron-right"></i>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderFavorites() {
    const filteredProperties = getFilteredProperties();

    resultCount.textContent = filteredProperties.length;
    grid.innerHTML = filteredProperties
      .map(createPropertyCard)
      .join('');

    const isEmpty = filteredProperties.length === 0;

    grid.hidden = isEmpty;
    emptyState.hidden = !isEmpty;
    clearButton.disabled = favorites.length === 0;
  }

  function removeFavorite(propertyId) {
    favorites = favorites.filter(
      (property) => property.id !== propertyId
    );

    saveFavorites();
    renderFavorites();
  }

  grid.addEventListener('click', (event) => {
    const heartButton = event.target.closest('[data-remove]');

    if (!heartButton) {
      return;
    }

    const propertyId = Number(heartButton.dataset.remove);
    removeFavorite(propertyId);
  });

  regionFilter.addEventListener('change', renderFavorites);
  typeFilter.addEventListener('change', renderFavorites);
  sortFilter.addEventListener('change', renderFavorites);

  clearButton.addEventListener('click', () => {
    if (!favorites.length) {
      return;
    }

    const shouldDelete = window.confirm(
      '저장한 관심매물을 모두 삭제할까요?'
    );

    if (!shouldDelete) {
      return;
    }

    favorites = [];
    saveFavorites();
    renderFavorites();
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) {
      return;
    }

    try {
      favorites = JSON.parse(event.newValue) || [];
      renderFavorites();
    } catch (error) {
      console.error('관심매물 변경사항을 반영하지 못했습니다.', error);
    }
  });

  initializeRegionFilter();
  saveFavorites();
  renderFavorites();
});
