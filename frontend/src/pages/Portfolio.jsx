import { useParams } from 'react-router-dom';
const Portfolio = () => {
  const { id } = useParams();
  return <h1 className="text-2xl font-bold">Портфолио студента #{id}</h1>;
};
export default Portfolio;