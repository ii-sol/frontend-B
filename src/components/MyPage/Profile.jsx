import { useId, useState } from "react";
import { styled } from "styled-components";
import { FiEdit2 } from "react-icons/fi";
import { updateUserInfo } from "../../services/user";
import { useSelector } from "react-redux";

import profiles from "../../assets/data/profileImages";

const fields = [["name", "이름", "text"], ["birthDate", "생일", "text"], ["phoneNum", "전화번호", "tel"]];

const Profile = ({ userInfo }) => {
  const fieldId = useId();
  const [isEditing, setIsEditing] = useState(false);
  const initialBirthDate = new Date(userInfo.birthDate);
  const initialBirthDateString = initialBirthDate.toISOString().slice(0, 10);
  const [profileData, setProfileData] = useState({
    name: userInfo.name,
    birthDate: initialBirthDateString,
    phoneNum: userInfo.phoneNum,
    profileId: userInfo.profileId,
  });

  const accessToken = useSelector((state) => state.user.accessToken);

  const handleEditClick = () => {
    if (isEditing === false) {
      setIsEditing(!isEditing);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    const isValidName = /^[\uAC00-\uD7A3]{2,5}$/.test(profileData.name); // 2~5글자의 한글 이름인지 체크하는 정규 표현식
    const isValidPhone = profileData.phoneNum.length === 13;
    const isValidBirth = profileData.birthDate.length === 10;

    if (isValidName && isValidPhone && isValidBirth) {
      try {
        await updateUserInfo(accessToken, profileData);
        alert("정보가 업데이트 되었습니다.");
      } catch (error) {
        console.error(error);
      }
      setIsEditing(false);
    } else {
      alert("잘못된 입력입니다.");
    }
  };

  const selectedProfile = profiles.find((profile) => profile.id === profileData.profileId);
  const profileImageSrc = selectedProfile ? selectedProfile.src : profiles[0].src;

  return (
    <Container>
      {!isEditing && <EditButton type="button" aria-label="내 정보 수정" onClick={handleEditClick}>
        <FiEdit2 size={20} aria-hidden="true" />
      </EditButton>}
      <ProfileWrapper data-editing={isEditing}>
        {!isEditing && <ProfileImage src={profileImageSrc} alt="" width="128" height="128" />}
        <InfoWrapper>
          {fields.map(([name, label, type]) => (
            <Info key={name}>
              {isEditing ? <>
                <label htmlFor={fieldId + name}>{label}</label>
                <Input id={fieldId + name} type={type} name={name} value={profileData[name]} onChange={handleChange} />
              </> : <><strong>{label}</strong><span>{profileData[name]}</span></>}
            </Info>
          ))}
        </InfoWrapper>
      </ProfileWrapper>
      {isEditing && <SaveButton type="button" onClick={handleSave}>저장</SaveButton>}
    </Container>
  );
};

export default Profile;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 212px;
  padding: clamp(14px, 4vw, 20px);
  background-color: #ffffff;
  filter: drop-shadow(0px 0px 5px #c8ddff);
  margin: 20px 0;
  border-radius: 15px;
`;

const ProfileWrapper = styled.div`
  display: grid;
  grid-template-columns: clamp(64px, 24vw, 128px) minmax(0, 1fr);
  gap: clamp(12px, 4vw, 20px);
  align-items: center;

  &[data-editing="true"] { grid-template-columns: minmax(0, 1fr); }
`;

const ProfileImage = styled.img`
  width: 100%;
  height: auto;
  border-radius: 50%;
`;

const InfoWrapper = styled.div`
  display: grid;
  gap: 7px;
`;

const Info = styled.div`
  display: grid;
  grid-template-columns: 4em minmax(0, 1fr);
  align-items: center;
  gap: 6px;
  font-size: 15px;

  & > label, & > strong { font-weight: 700; }
  & > span { overflow-wrap: anywhere; }
`;

const Input = styled.input`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 6px 8px;
  border: 1px solid #ccd9eb;
  border-radius: 7px;
  font: inherit;
`;

const EditButton = styled.button`
  align-self: flex-end;
  display: inline-grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  border: 1px solid #dce6f3;
  border-radius: 9px;
  color: #174985;
  background: #fff;

  &:hover { background: #eef4ff; }
`;

const SaveButton = styled(EditButton)`
  padding: 8px 14px;
  font-weight: 700;
`;
