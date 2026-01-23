import { LiveLocationManagerConstructorParameters } from 'stream-chat';
import {
  // Attachment,
  AttachmentPreviewList,
  AttachmentPreviewListProps,
  // AttachmentProps,
  // Geolocation,
  // GeolocationMapProps,
  GeolocationPreviewProps,
  // GeolocationProps,
  ShareGeolocationMapProps,
  ShareLocationDialog,
  ShareLocationDialogProps,
} from 'stream-chat-react';
// import 'leaflet/dist/leaflet.css';
// import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

const shareDurations = [60 * 1000, 60 * 60 * 1000, 8 * 60 * 60 * 1000];

// retrieves the current position when emitted by watchPosition subscription
export const watchLocationNormal: LiveLocationManagerConstructorParameters['watchLocation'] =
  (handler) => {
    const watch = navigator.geolocation.watchPosition((position) => {
      handler({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    });
    return () => navigator.geolocation.clearWatch(watch);
  };

// retrieves the current position every 5 seconds
export const watchLocationTimed: LiveLocationManagerConstructorParameters['watchLocation'] =
  (handler) => {
    const timer = setInterval(() => {
      navigator.geolocation.getCurrentPosition((position) => {
        handler({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      });
    }, 5000);
    return () => {
      clearInterval(timer);
    };
  };

export const getDeviceId = () => {
  let deviceId = localStorage.getItem('deviceId');
  if (!deviceId) {
    deviceId = `device-${crypto.randomUUID()}`;
    localStorage.setItem('deviceId', deviceId);
  }
  return deviceId;
};

const GeolocationMap = (props: GeolocationPreviewProps) => {
  // return (
  //   <MapContainer
  //     center={[latitude, longitude]}
  //     zoom={13}
  //     style={{ height: '300px', width: '100%' }}>
  //     <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
  //     <Marker position={[latitude, longitude]}>
  //       <Popup>You are here</Popup>
  //     </Marker>
  //   </MapContainer>
  // );
  return (
    <div>
      <p>Geolocation Map Placeholder</p>
      <p>
        Lat:{props.location.latitude}, Lng:{props.location.longitude}
      </p>
    </div>
  );
};

const ShareGeolocationMap = ({
  geolocationPositionError,
  loadingLocation,
  latitude,
  longitude,
  restartLocationWatching,
}: ShareGeolocationMapProps) => {
  if (loadingLocation) {
    return <div>Loading location...</div>;
  }

  if (!latitude || !longitude || geolocationPositionError) {
    return (
      <div>
        <div>Could not retrieve the geolocation position.</div>
        <button onClick={restartLocationWatching}>Retry</button>
      </div>
    );
  }

  return <GeolocationMap latitude={latitude} longitude={longitude} />;
};

// export const CustomGeolocation = (props: Coords) => (
//   <Geolocation {...props} GeolocationMap={GeolocationMap} />
// );

// export const CustomAttachment = (props: AttachmentProps) => (
//   <Attachment {...props} Geolocation={CustomGeolocation} />
// );

export const CustomShareLocationDialog = (props: ShareLocationDialogProps) => (
  <ShareLocationDialog
    {...props}
    GeolocationMap={ShareGeolocationMap}
    shareDurations={shareDurations}
  />
);

export const CustomAttachmentPreviewList = (
  props: AttachmentPreviewListProps,
) => <AttachmentPreviewList {...props} GeolocationPreview={GeolocationMap} />;
