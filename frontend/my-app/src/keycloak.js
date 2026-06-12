import Keycloak from 'keycloak-js';

const keycloakConfig = {
    url: 'http://localhost:8181', // Cổng mới của Keycloak
    realm: 'dealwear-realm',      // Tên Realm bạn đã tạo
    clientId: 'react-frontend'    // Tên Client bạn đã tạo
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
