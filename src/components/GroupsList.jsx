import React from 'react';
import { Users, ChevronRight, Calendar } from 'lucide-react';

export default function GroupsList({ groups, handleGroupClick }) {
    return (
        <div className="groups-container">
            <ul className="groups-list">
                {groups && groups.groups.map((group) => (
                    <li key={group.id} className="group-card" onClick={() => handleGroupClick(group)}>
                        <div className="group-card__content">
                            <div className="group-card__header">
                                <div className="group-card__icon">
                                    <Users size={20} />
                                </div>
                                <div className="group-card__title">
                                    <h3>{group.name}</h3>
                                    {group.description && <p className="group-card__description">{group.description}</p>}
                                </div>
                                <div className="group-card__arrow">
                                    <ChevronRight size={20} />
                                </div>
                            </div>
                            <div className="group-card__meta">
                                {group.createdAt && (
                                    <div className="group-meta-item">
                                        <Calendar size={16} />
                                        <span>{new Date(group.createdAt).toLocaleDateString("ru-RU")}</span>
                                    </div>
                                )}
                                {group.memberCount !== undefined && (
                                    <div className="group-meta-item">
                                        <Users size={16} />
                                        <span>
                                            {group.memberCount == 1 ? "1 учащийся" : `${group.memberCount} учащихся`}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="group-card__overlay"></div>
                    </li>
                ))}
            </ul>
            {(!groups || groups.groups.length === 0) && (
                <div className="groups-empty">
                    <Users size={48} className="groups-empty__icon" />
                    <h3>Группы не найдены</h3>
                    <p>Пока что вы не создали ни одной группы</p>
                </div>
            )}
        </div>
    );
} 