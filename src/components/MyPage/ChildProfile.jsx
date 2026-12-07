import { styled } from "styled-components";
import { getCredibility } from "../../utils/getCredibility";

export default function ChildProfile({ childInfo }) {
  const birthDate = new Date(childInfo.birthDate);
  const birthday = childInfo.birthDate && Number.isFinite(birthDate.getTime())
    ? birthDate.toISOString().slice(0, 10) : "미확인";
  const details = [
    ["이름", childInfo.name],
    ["생일", birthday],
    ["전화번호", childInfo.phoneNum],
    ["신뢰도", getCredibility(childInfo.score)],
  ];

  return (
    <Container>
      <ProfileImage src={childInfo.src} alt="" width="128" height="128" />
      <InfoWrapper>
        {details.map(([label, value]) => (
          <Info key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Info>
        ))}
      </InfoWrapper>
    </Container>
  );
}

const Container = styled.div`
  display: grid;
  grid-template-columns: clamp(64px, 24vw, 128px) minmax(0, 1fr);
  gap: clamp(12px, 4vw, 20px);
  align-items: center;
  width: 100%;
  min-height: 176px;
  padding: clamp(14px, 4vw, 20px);
  background: #fff;
  filter: drop-shadow(0px 0px 5px #c8ddff);
  margin: 20px 0;
  border-radius: 15px;
`;

const ProfileImage = styled.img`
  width: 100%;
  height: auto;
  border-radius: 50%;
`;

const InfoWrapper = styled.dl`
  display: grid;
  gap: 7px;
  margin: 0;
`;

const Info = styled.div`
  display: grid;
  grid-template-columns: 4em minmax(0, 1fr);
  gap: 6px;
  font-size: 15px;

  & > dt { font-weight: 700; }
  & > dd { margin: 0; overflow-wrap: anywhere; }
`;
