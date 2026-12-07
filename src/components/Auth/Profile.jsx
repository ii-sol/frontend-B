import React from "react";
import availableProfiles from "../../assets/data/profileImages";

export default function Profile({ selectedProfileId, onSelectProfile, disabled }) {
  return (
    <div className="isol-signup-profiles" role="group" aria-label="프로필 그림">
      {availableProfiles.map((profile) => (
        <button key={profile.id} type="button" aria-pressed={selectedProfileId === profile.id}
          aria-label={profile.name || `프로필 ${profile.id}`} disabled={disabled} onClick={() => onSelectProfile(profile.id)}>
          <img src={profile.src} alt="" />
        </button>
      ))}
    </div>
  );
}
